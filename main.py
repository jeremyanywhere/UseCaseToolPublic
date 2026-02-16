from fastapi import FastAPI, HTTPException
from fastapi.responses import Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import json
import logging
import re
import os
import io
from datetime import datetime
from pathlib import Path
from googleapiclient.discovery import build
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from pydantic_ai import Agent
from pydantic_ai.models.openai import OpenAIChatModel

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "https://winwaiv.ai",
        "http://winwaiv.ai"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load configuration
config_path = Path("config.json")
config = {}

try:
    with open(config_path, "r") as f:
        config = json.load(f)
        logger.info("Configuration loaded successfully")
        logger.info(f"TEMPLATE_ID: {config.get('TEMPLATE_ID', 'Not found')}")
except FileNotFoundError:
    logger.error(f"Configuration file not found at {config_path}")
except json.JSONDecodeError:
    logger.error("Invalid JSON in configuration file")

# OAuth2 scopes required
SCOPES = [
    'https://www.googleapis.com/auth/documents',
    'https://www.googleapis.com/auth/drive'
]

def get_credentials():
    """
    Load OAuth2 credentials from token.json
    """
    creds = None
    
    if os.path.exists('token.json'):
        creds = Credentials.from_authorized_user_file('token.json', SCOPES)
    
    # If credentials are expired, refresh them
    if creds and creds.expired and creds.refresh_token:
        try:
            creds.refresh(Request())
            # Save refreshed credentials
            with open('token.json', 'w') as token:
                token.write(creds.to_json())
            logger.info("Token refreshed successfully")
        except Exception as e:
            logger.error(f"Failed to refresh token: {e}")
            raise HTTPException(
                status_code=401,
                detail="Token expired and refresh failed. Please run generate_token.py to re-authenticate."
            )
    
    if not creds or not creds.valid:
        raise HTTPException(
            status_code=401,
            detail="No valid credentials found. Please run generate_token.py to authenticate."
        )
    
    return creds


# Request model for the POST endpoint
class UseCaseData(BaseModel):
    customer: str
    uc1_name: str
    uc1_problem: str
    uc1_how_helps: str
    uc1_potential_impact: str
    uc1_tip: str
    uc2_name: str
    uc2_problem: str
    uc2_how_helps: str
    uc2_potential_impact: str
    uc2_tip: str
    uc3_name: str
    uc3_problem: str
    uc3_how_helps: str
    uc3_potential_impact: str
    uc3_tip: str


# Request models for wizard data
class ContactInfo(BaseModel):
    name: str
    email: str
    company: str


class TeamProfile(BaseModel):
    headcount: str = "NOT USED"
    role: str = "NOT USED"
    region: str = "NOT USED"


class WizardData(BaseModel):
    contact: ContactInfo
    teamProfile: TeamProfile
    bottlenecks: str
    priorities: List[str]
    aiMaturity: str
    impactAreas: List[str]
    blockers: str


@app.get("/ping")
async def ping():
    """Enhanced ping endpoint to check server, Google Docs, and LLM connectivity"""
    
    # Test Google Doc connection
    google_doc_status = "OK"
    try:
        template_id = config.get('TEMPLATE_ID', '').strip()
        if not template_id:
            google_doc_status = "TEMPLATE_ID not configured in config.json"
        else:
            # Try to read the template document
            docs_service = get_google_docs_service()
            docs_service.documents().get(documentId=template_id).execute()
            google_doc_status = "OK"
    except Exception as e:
        google_doc_status = str(e)
    
    # Test LLM connection
    llm_status = "OK"
    try:
        api_key = os.getenv('OPENAI_API_KEY')
        if not api_key:
            llm_status = "OPENAI_API_KEY environment variable not set"
        else:
            # Create a simple agent to test connectivity
            agent = Agent(
                model=OpenAIChatModel('gpt-4o'),
                output_type=str,
                system_prompt="You are a helpful assistant. Respond exactly as requested."
            )
            
            # Ask the LLM to respond with "OK"
            result = await agent.run("Respond with the word OK")
            
            # Verify we got a response (even if not exactly "OK", connection works)
            if result.output:
                llm_status = "OK"
            else:
                llm_status = "No response from LLM"
    except Exception as e:
        llm_status = str(e)
    
    return {
        "message": "Server is running",
        "GoogleDoc Connection": google_doc_status,
        "LLM Connection": llm_status
    }


def sanitize_filename(name: str) -> str:
    """
    Sanitize customer name for use in filename by removing spaces and special characters
    """
    # Remove spaces and special characters, keep only alphanumeric and underscores
    sanitized = re.sub(r'[^\w]', '', name)
    return sanitized


def escape_text_for_document(text: str) -> str:
    """
    Escape special characters in text for safe insertion into Google Docs
    """
    # Google Docs API handles most characters, but we should ensure proper encoding
    # Replace common escape sequences with their actual characters
    replacements = {
        '\\n': '\n',
        '\\t': '\t',
        '\\r': '\r',
    }
    
    result = text
    for escape_seq, actual_char in replacements.items():
        result = result.replace(escape_seq, actual_char)
    
    return result


def get_google_docs_service():
    """
    Initialize and return Google Docs API service with OAuth2 credentials
    """
    creds = get_credentials()
    service = build('docs', 'v1', credentials=creds)
    return service


def get_google_drive_service():
    """
    Initialize and return Google Drive API service with OAuth2 credentials
    """
    creds = get_credentials()
    service = build('drive', 'v3', credentials=creds)
    return service


def copy_template_document(template_id: str, new_title: str) -> str:
    """
    Copy a Google Doc template to a new document
    Returns the ID of the newly created document
    """
    try:
        drive_service = get_google_drive_service()
        
        # Copy the file
        copied_file = drive_service.files().copy(
            fileId=template_id,
            body={'name': new_title}
        ).execute()
        
        return copied_file.get('id')
    except Exception as e:
        logger.error(f"Error copying template document: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to copy template document: {str(e)}"
        )


def replace_placeholders_in_document(document_id: str, replacements: dict):
    """
    Replace all {{placeholder}} occurrences in the document with their values
    """
    try:
        docs_service = get_google_docs_service()
        
        # Build the requests for batch replacement
        requests = []
        
        for placeholder, value in replacements.items():
            # Escape the value for safe insertion
            escaped_value = escape_text_for_document(value)
            
            # Create replace all text request
            requests.append({
                'replaceAllText': {
                    'containsText': {
                        'text': f'{{{{{placeholder}}}}}',
                        'matchCase': True
                    },
                    'replaceText': escaped_value
                }
            })
        
        # Execute batch update
        if requests:
            docs_service.documents().batchUpdate(
                documentId=document_id,
                body={'requests': requests}
            ).execute()
            
        logger.info(f"Successfully replaced {len(requests)} placeholders in document")
        
    except Exception as e:
        logger.error(f"Error replacing placeholders in document: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to replace placeholders in document: {str(e)}"
        )


def export_document_as_pdf(document_id: str) -> bytes:
    """
    Export a Google Doc as PDF
    Returns the PDF content as bytes
    """
    try:
        from googleapiclient.http import MediaIoBaseDownload
        
        drive_service = get_google_drive_service()
        
        logger.info(f"Exporting document {document_id} as PDF...")
        
        # Export the document as PDF
        request = drive_service.files().export_media(
            fileId=document_id,
            mimeType='application/pdf'
        )
        
        # Download the PDF content
        pdf_buffer = io.BytesIO()
        downloader = MediaIoBaseDownload(pdf_buffer, request)
        
        done = False
        while not done:
            status, done = downloader.next_chunk()
            if status:
                logger.info(f"PDF export progress: {int(status.progress() * 100)}%")
        
        # Get the PDF bytes
        pdf_buffer.seek(0)
        pdf_bytes = pdf_buffer.read()
        
        logger.info(f"PDF export completed successfully - {len(pdf_bytes)} bytes")
        
        # Verify it's actually a PDF
        if not pdf_bytes.startswith(b'%PDF'):
            logger.error("Exported content is not a valid PDF!")
            logger.error(f"First 100 bytes: {pdf_bytes[:100]}")
            raise HTTPException(
                status_code=500,
                detail="Exported content is not a valid PDF"
            )
        
        return pdf_bytes
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error exporting document as PDF: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to export document as PDF: {str(e)}"
        )


def append_to_document(document_id: str, text: str):
    """
    Append text to the end of a Google Doc with a page break before it
    """
    try:
        docs_service = get_google_docs_service()
        
        # First, get the document to find the end index
        document = docs_service.documents().get(documentId=document_id).execute()
        
        # Get the body content
        body = document.get('body', {})
        content = body.get('content', [])
        
        # Find the actual end index from the document
        # The last element contains the end of the document
        if content:
            # Get the last structural element's endIndex
            last_element = content[-1]
            end_index = last_element.get('endIndex', 1)
            # Subtract 1 to insert before the final newline
            insert_index = end_index - 1
        else:
            # If no content, start at index 1 (after the document start)
            insert_index = 1
        
        logger.info(f"Inserting at index {insert_index} in document {document_id}")
        
        # Insert a page break followed by the text at the end of the document
        requests = [
            {
                'insertPageBreak': {
                    'location': {
                        'index': insert_index
                    }
                }
            },
            {
                'insertText': {
                    'location': {
                        'index': insert_index + 1
                    },
                    'text': text
                }
            }
        ]
        
        # Execute the batch update
        result = docs_service.documents().batchUpdate(
            documentId=document_id,
            body={'requests': requests}
        ).execute()
        
        logger.info(f"Successfully appended page break and {len(text)} characters to document")
        logger.info(f"Batch update result: {result}")
        
    except Exception as e:
        logger.error(f"Error appending to document: {str(e)}")
        logger.error(f"Document ID: {document_id}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to append to document: {str(e)}"
        )


def format_wizard_data(data: WizardData) -> str:
    """
    Format wizard data into a readable string for logging
    """
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # Only include team profile if it's not the default "NOT USED" values
    team_section = ""
    if (data.teamProfile.headcount != "NOT USED" or
        data.teamProfile.role != "NOT USED" or
        data.teamProfile.region != "NOT USED"):
        team_section = f"""
TEAM PROFILE:
  Headcount: {data.teamProfile.headcount}
  Role:      {data.teamProfile.role}
  Region:    {data.teamProfile.region}
"""
    
    formatted = f"""------------------------------
Company Name: {data.contact.company}
Date: {timestamp}
------------------------------

CONTACT INFORMATION:
  Name:    {data.contact.name}
  Email:   {data.contact.email}
  Company: {data.contact.company}
{team_section}
BOTTLENECKS:
{data.bottlenecks}

PRIORITIES:
{chr(10).join(f"  • {priority}" for priority in data.priorities)}

AI MATURITY LEVEL:
  {data.aiMaturity}

IMPACT AREAS:
{chr(10).join(f"  • {area}" for area in data.impactAreas)}

BLOCKERS:
{data.blockers}


"""
    return formatted


@app.post("/log_form")
async def log_form(data: WizardData):
    """
    POST endpoint to log wizard form data to a Google Doc
    Appends the wizard data in a readable format to the log document
    """
    logger.info("=" * 80)
    logger.info("📝 /log_form ENDPOINT CALLED")
    logger.info("=" * 80)
    logger.info(f"Contact: {data.contact.name} ({data.contact.email})")
    logger.info(f"Company: {data.contact.company}")
    logger.info(f"Request body received: {data.model_dump_json()[:200]}...")
    
    # Get log document ID from config
    log_id = config.get('LOG_ID', '').strip()
    if not log_id:
        raise HTTPException(
            status_code=500,
            detail="LOG_ID not configured properly in config.json"
        )
    
    logger.info(f"Using log document ID: {log_id}")
    
    # Format the wizard data
    formatted_data = format_wizard_data(data)
    
    # Append to the log document
    logger.info("Appending data to log document...")
    append_to_document(log_id, formatted_data)
    
    logger.info("=" * 80)
    logger.info("Wizard data logged successfully!")
    logger.info("=" * 80)
    
    # Return success response
    return {
        "status": "success",
        "message": "Wizard data logged successfully",
        "log_url": f"https://docs.google.com/document/d/{log_id}/edit",
        "timestamp": datetime.now().isoformat()
    }


@app.post("/get_use_cases", response_model=UseCaseData)
async def get_use_cases(data: WizardData):
    """
    POST endpoint to generate AI use cases based on wizard form data
    Uses PydanticAI to analyze the data and generate three relevant use cases
    """
    logger.info("=" * 80)
    logger.info("🤖 /get_use_cases ENDPOINT CALLED")
    logger.info("=" * 80)
    logger.info(f"Contact: {data.contact.name} ({data.contact.email})")
    logger.info(f"Company: {data.contact.company}")
    logger.info(f"AI Maturity: {data.aiMaturity}")
    logger.info(f"Priorities: {data.priorities}")
    logger.info(f"Impact Areas: {data.impactAreas}")
    
    # Check API key from environment (PydanticAI reads it automatically)
    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="OPENAI_API_KEY environment variable not set"
        )
    
    # Create the PydanticAI agent with structured output
    agent = Agent(
        model=OpenAIChatModel('gpt-4o'),
        output_type=UseCaseData,
        system_prompt="""You are an AI consultant helping companies identify valuable AI use cases.
Based on the company information provided, generate three compelling, specific, and actionable AI use cases. These should be based on GenAI workflows, which could be implemented with either simple agentic tools,  human in a loop, 
basic LLMS use. They should be real and known about in industry. The maturity level of the company should be taken into account when generating use cases. The maturity level maps to the following descriptions:

	Exploring · Initial awareness but limited implementation
	Emergent · Experimenting and identifying use cases
	Established · Strategic implementation across key functions
	Embedded · Embedded throughout the org with measurable ROI
	Evolved · Drives innovation at scale across the business

For each use case, provide:
- A clear, descriptive name
- The specific problem it addresses
- How Generative AI helps solve this problem
- The potential business impact (be specific with metrics where possible)
- A practical tip for implementation

Make the use cases realistic, tailored to the company's context, priorities, and current bottlenecks.
Focus on quick wins and high-impact opportunities that align with their AI maturity level, in other words, don't recommend an overly technical and complicated agentic use case if the company is at an early maturity level."""
    )
    
    # Prepare the context for the LLM, excluding team profile if not used
    team_context = ""
    if (data.teamProfile.headcount != "NOT USED" or
        data.teamProfile.role != "NOT USED" or
        data.teamProfile.region != "NOT USED"):
        team_context = f"""Team Size: {data.teamProfile.headcount}
Role/Department: {data.teamProfile.role}
Region: {data.teamProfile.region}

"""
    
    context = f"""Company: {data.contact.company}
{team_context}Current Bottlenecks:
{data.bottlenecks}

Top Priorities:
{chr(10).join(f"- {priority}" for priority in data.priorities)}

AI Maturity Level: {data.aiMaturity}

Key Impact Areas:
{chr(10).join(f"- {area}" for area in data.impactAreas)}

Current Blockers:
{data.blockers}

Based on this information, generate three specific AI use cases that would be most valuable for this company."""
    
    try:
        logger.info("Calling PydanticAI agent to generate use cases...")
        
        # Run the agent
        result = await agent.run(context)
        
        logger.info("Use cases generated successfully!")
        logger.info("=" * 80)
        
        return result.output
        
    except Exception as e:
        import traceback
        logger.error(f"Error generating use cases: {str(e)}")
        logger.error(f"Full traceback:\n{traceback.format_exc()}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate use cases: {str(e)}"
        )


@app.post("/generate_report")
async def generate_report(data: UseCaseData):
    """
    POST endpoint to generate a Google Doc report from template with use case data
    Returns the generated report as a PDF file
    """
    logger.info("=" * 80)
    logger.info("📄 /generate_report ENDPOINT CALLED")
    logger.info("=" * 80)
    logger.info(f"Customer: {data.customer}")
    logger.info(f"Use Case 1: {data.uc1_name}")
    logger.info(f"Use Case 2: {data.uc2_name}")
    logger.info(f"Use Case 3: {data.uc3_name}")
    
    # Get template ID from config
    template_id = config.get('TEMPLATE_ID', '').strip()
    if not template_id or template_id == 'your-template-id-here':
        raise HTTPException(
            status_code=500,
            detail="TEMPLATE_ID not configured properly in config.json"
        )
    
    logger.info(f"Using template ID: {template_id}")
    logger.info(f"Template ID length: {len(template_id)}")
    
    # Create sanitized filename
    sanitized_customer = sanitize_filename(data.customer)
    new_doc_title = f"{sanitized_customer}_UseCase_Report"
    
    logger.info(f"Creating new document: {new_doc_title}")
    
    # Copy the template document
    new_doc_id = copy_template_document(template_id, new_doc_title)
    logger.info(f"Document copied successfully. New document ID: {new_doc_id}")
    
    # Prepare replacements dictionary
    replacements = {
        'customer': data.customer,
        'uc1_name': data.uc1_name,
        'uc1_problem': data.uc1_problem,
        'uc1_how_helps': data.uc1_how_helps,
        'uc1_potential_impact': data.uc1_potential_impact,
        'uc1_tip': data.uc1_tip,
        'uc2_name': data.uc2_name,
        'uc2_problem': data.uc2_problem,
        'uc2_how_helps': data.uc2_how_helps,
        'uc2_potential_impact': data.uc2_potential_impact,
        'uc2_tip': data.uc2_tip,
        'uc3_name': data.uc3_name,
        'uc3_problem': data.uc3_problem,
        'uc3_how_helps': data.uc3_how_helps,
        'uc3_potential_impact': data.uc3_potential_impact,
        'uc3_tip': data.uc3_tip,
    }
    
    # Replace all placeholders in the document
    logger.info("Replacing placeholders in document...")
    replace_placeholders_in_document(new_doc_id, replacements)
    
    # Export document as PDF
    logger.info("Exporting document as PDF...")
    pdf_content = export_document_as_pdf(new_doc_id)
    
    logger.info("=" * 80)
    logger.info("Report generation completed successfully!")
    logger.info(f"PDF size: {len(pdf_content)} bytes")
    logger.info("=" * 80)
    
    # Return PDF as response
    pdf_filename = f"{new_doc_title}.pdf"
    return Response(
        content=pdf_content,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{pdf_filename}"',
            "X-Document-ID": new_doc_id,
            "X-Document-URL": f"https://docs.google.com/document/d/{new_doc_id}/edit"
        }
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
