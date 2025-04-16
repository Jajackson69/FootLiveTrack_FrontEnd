# Stage 1: Build the frontend application
FROM node:16 AS builder
WORKDIR /app

# Copy package.json and package-lock.json first to leverage caching
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the frontend application code
COPY . .

# Expose the port for the frontend (3000 for React development server)
EXPOSE 3000

# Start the React development server
CMD ["npm", "start"]
