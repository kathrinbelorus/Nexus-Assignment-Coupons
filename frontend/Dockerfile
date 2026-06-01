# Use official Node alpine runtime
FROM node:18-alpine

# Set directory inside container
WORKDIR /app

# Copy dependency configs
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application files
COPY . .

# Expose Vite development port
EXPOSE 5173

# Run development server exposing host so external requests resolve
CMD ["npm", "run", "dev", "--", "--host"]
