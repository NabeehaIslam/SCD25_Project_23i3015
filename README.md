About this  Project : 
This is a backend application with MongoDB for storing records. The project is containerized using Docker and orchestrated with Docker Compose, making it easy to set up, run, and manage locally.

Prerequisites : 
Docker
Docker Compose

Getting Started
1. Clone the repository
git clone <repo-url>
cd SCDProject25

2. Start services
To build and run the backend with MongoDB:
docker compose -f docker-compose-2.yml up -d --build

-f docker-compose-2.yml → uses the second compose file
--build → builds the backend image from Dockerfile

3. Access the backend container
docker compose -f docker-compose-2.yml exec backend node main.js

4. Stop services
docker compose -f docker-compose-2.yml down

Project Structure : 
SCDProject25/
├── Dockerfile           # Backend Dockerfile
├── docker-compose.yml   # Old compose file
├── docker-compose-2.yml # Local build compose file
├── src/                 # Backend source code
├── .env.custom          # Environment variables
└── README.md

Key Features : 

MongoDB for data storage
Backend containerized for easy development
Persistent volumes for database and backups
Custom bridge network for seamless service communication
