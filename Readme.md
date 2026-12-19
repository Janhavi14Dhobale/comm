# SpareLink – Industrial Spare Parts Network

## Project Overview
SpareLink is a web-based industrial spare parts discovery and supplier management platform. It helps customers find required industrial spare parts, connect with suppliers, submit requests, and track their orders.

## Key Features
- Industrial spare parts inventory management.
- Search and filter available spare parts.
- Supplier inventory registration.
- Customer part request submission.
- Smart matching for alternative parts.
- Unique tracking IDs for customer requests.
- Supplier request approval and rejection.
- Automatic stock deduction after request approval.
- Supabase database integration.

## Technology Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python, Flask
- **Database:** Supabase
- **Environment Variables:** Python dotenv

## Project Structure

```text
Industrial-commerce/
│
├── app.py
├── db.py
├── requirements.txt
├── README.md
├── .gitignore
│
├── templates/
│   └── index.html
│
└── static/
    └── script.js
```

## Installation and Setup

1. Clone the repository:

   `git clone https://github.com/Janhavi14Dhobale/Industrial-commerce.git`

2. Navigate into the project folder:

   `cd Industrial-commerce`

3. Install dependencies:

   `pip install -r requirements.txt`

4. Create a `.env` file in the root directory and configure:

   ```env
   SUPABASE_URL=your_supabase_url
   SUPABASE_KEY=your_supabase_publishable_key
   ```

5. Run the application:

   `python app.py`

6. Open your browser at:

   `http://127.0.0.1:5000`

## Deployment
The application is configured for deployment using Render. Add the Supabase environment variables in the Render dashboard.

## Security Note
Supabase credentials are not included in this repository. Users must configure their own environment variables.

## Repository
https://github.com/Janhavi14Dhobale/Industrial-commerce
