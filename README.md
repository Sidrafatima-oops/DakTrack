# DakTrack
### Real-Time Delivery Tracking & Order Management System

DakTrack is a web-based parcel tracking and order management system designed to simplify shipment creation, tracking, and delivery management.

## Features

- User Registration and Login
- Parcel and Shipment Creation
- Automatic Tracking ID Generation
- Customer Dashboard
- Admin Dashboard
- Delivery Agent Dashboard
- Shipment Status Management
- Parcel Tracking Timeline
- Delivery Charge Calculation
- Digital Receipt Generation
- Shipment Search and Filtering

## Technology Stack

**Frontend**
- React.js
- Vite
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

## Project Structure

```text
DakTrack/
├── public/
├── src/
│   ├── AdminDashboard.jsx
│   ├── CustomerDashboard.jsx
│   ├── DeliveryAgentDashboard.jsx
│   ├── CreateShipment.jsx
│   ├── Login.jsx
│   ├── register.jsx
│   └── App.jsx
├── server/
│   ├── models/
│   ├── index.js
│   └── package.json
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Sidrafatima-oops/DakTrack.git
cd DakTrack
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder and configure your MongoDB connection string and required environment variables.

### 4. Run the backend

```bash
node index.js
```

### 5. Run the frontend

Open another terminal in the project root:

```bash
npm run dev
```

## Future Scope

- GPS-based live parcel tracking
- Real-time delivery notifications
- Online payment gateway integration
- Advanced route optimization
- Courier service API integration

## Project Information

**Project Name:** DakTrack  
**Project Type:** Web-Based Delivery Tracking and Management System  
**Organization:** Unified Mentor  
**Developer:** Sidra Fatima
