# Use Node.js 18 as base image (required for MongoDB driver and fetch API)
FROM node:18

# Set working directory inside container
WORKDIR /app

# Copy package files first (for better caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Expose port 3000 (not used for CLI app, but good practice)
EXPOSE 3000

# Set environment variable to indicate production
ENV NODE_ENV=production

# Command to run the application
CMD ["node", "main.js"]
