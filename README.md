# Use Case Report Generator

FastAPI application that generates Google Docs reports from a template using use case data.

## Setup

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Generate OAuth2 Token

The application uses OAuth2 authentication to access Google Docs and Drive APIs. You need to generate a token with the correct scopes.

Run the token generator script:

```bash
python generate_token.py
```

This will:
- Use your existing `token.json` credentials (client_id and client_secret)
- Open a browser window for you to authorize the application
- Request the following scopes:
  - `https://www.googleapis.com/auth/documents` - Read and write Google Docs
  - `https://www.googleapis.com/auth/drive.file` - Create and manage files in Google Drive
- Save the new token with proper permissions to `token.json`

**Important**: You must authorize the application with your Google account that has access to the template document.

### 3. Configure Template ID

Update [`config.json`](config.json:1) with your Google Doc template ID:

```json
{
  "TEMPLATE_ID": "your-template-document-id"
}
```

The template ID is found in the Google Doc URL:
`https://docs.google.com/document/d/TEMPLATE_ID_HERE/edit`

### 4. Prepare Your Template Document

Your Google Doc template should contain placeholders in the format `{{field_name}}`. The application will replace these with actual values.

Supported placeholders:
- `{{customer}}` - Customer name
- `{{uc1_name}}` - Use case 1 name
- `{{uc1_problem}}` - Use case 1 problem description
- `{{uc1_how_helps}}` - Use case 1 solution description
- `{{uc1_potential_impact}}` - Use case 1 impact
- `{{uc1_tip}}` - Use case 1 tip
- `{{uc2_name}}` - Use case 2 name
- `{{uc2_problem}}` - Use case 2 problem description
- `{{uc2_how_helps}}` - Use case 2 solution description
- `{{uc2_potential_impact}}` - Use case 2 impact
- `{{uc2_tip}}` - Use case 2 tip
- `{{uc3_name}}` - Use case 3 name
- `{{uc3_problem}}` - Use case 3 problem description
- `{{uc3_how_helps}}` - Use case 3 solution description
- `{{uc3_potential_impact}}` - Use case 3 impact
- `{{uc3_tip}}` - Use case 3 tip

## Running the Application

Start the FastAPI server:

```bash
python main.py
```

Or using uvicorn:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The server will start on `http://localhost:8000`

## API Endpoints

### GET /ping

Health check endpoint.

**Response:**
```json
{
  "message": "hello"
}
```

### POST /generate_report

Generate a use case report from the template.

**Request Body:**
```json
{
  "customer": "Acme Corp",
  "uc1_name": "Inventory Management",
  "uc1_problem": "Manual tracking is error-prone",
  "uc1_how_helps": "Automated real-time tracking",
  "uc1_potential_impact": "30% reduction in errors",
  "uc1_tip": "Start with high-value items",
  "uc2_name": "Order Processing",
  "uc2_problem": "Slow order fulfillment",
  "uc2_how_helps": "Streamlined workflow",
  "uc2_potential_impact": "50% faster processing",
  "uc2_tip": "Integrate with existing systems",
  "uc3_name": "Customer Analytics",
  "uc3_problem": "Limited customer insights",
  "uc3_how_helps": "Advanced analytics dashboard",
  "uc3_potential_impact": "Better decision making",
  "uc3_tip": "Focus on key metrics first"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Use case report generated successfully",
  "customer": "Acme Corp",
  "document_id": "1abc123...",
  "document_title": "AcmeCorp_UseCase_Report",
  "document_url": "https://docs.google.com/document/d/1abc123.../edit"
}
```

## Testing

### Using curl

```bash
curl -X POST http://localhost:8000/generate_report \
  -H "Content-Type: application/json" \
  -d '{
    "customer": "Acme Corp",
    "uc1_name": "Inventory Management",
    "uc1_problem": "Manual tracking is error-prone",
    "uc1_how_helps": "Automated real-time tracking",
    "uc1_potential_impact": "30% reduction in errors",
    "uc1_tip": "Start with high-value items",
    "uc2_name": "Order Processing",
    "uc2_problem": "Slow order fulfillment",
    "uc2_how_helps": "Streamlined workflow",
    "uc2_potential_impact": "50% faster processing",
    "uc2_tip": "Integrate with existing systems",
    "uc3_name": "Customer Analytics",
    "uc3_problem": "Limited customer insights",
    "uc3_how_helps": "Advanced analytics dashboard",
    "uc3_potential_impact": "Better decision making",
    "uc3_tip": "Focus on key metrics first"
  }'
```

### Using Swagger UI

Navigate to `http://localhost:8000/docs` for interactive API documentation where you can test the endpoints directly.

## How It Works

1. **Authentication**: Uses OAuth2 credentials from `token.json` to authenticate with Google APIs
2. **Copy Template**: Copies the template document specified in `config.json` to a new document
3. **Rename Document**: Names the new document as `{customer}_UseCase_Report` (with spaces removed from customer name)
4. **Replace Placeholders**: Replaces all `{{field}}` placeholders in the document with the provided values
5. **Return URL**: Returns the URL to the newly created document

## Token Refresh

The application automatically refreshes expired tokens. If the refresh fails, you'll need to re-run `generate_token.py` to re-authenticate.

## Troubleshooting

### "No valid credentials found"
Run `python generate_token.py` to authenticate.

### "Token expired and refresh failed"
Run `python generate_token.py` to re-authenticate.

### "Failed to copy template document"
Ensure your Google account has access to the template document specified in `config.json`.

### Authentication errors
Make sure you've authorized the application with the correct scopes by running `generate_token.py`.
