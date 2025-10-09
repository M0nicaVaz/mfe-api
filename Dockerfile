FROM node:20-alpine

WORKDIR /app

# Copy package manifest for caching benefits
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Expose API port
EXPOSE 5555

# Start development server
CMD ["npm", "run", "dev"]
