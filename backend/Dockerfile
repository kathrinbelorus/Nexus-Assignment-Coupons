# Use lightweight official Node image
FROM node:18-alpine

# Set working directory inside container
WORKDIR /app

# Copy dependency definitions
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application source code
COPY . .

# Expose port the app runs on
EXPOSE 5000

# Start application using dev script
CMD ["npm", "run", "dev"]
