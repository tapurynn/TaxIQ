# Base image
FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Define Build Arguments
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Install app dependencies
COPY package*.json ./
RUN npm ci

# Bundle app source
COPY . .

# Build the Vite application
RUN npm run build

# Expose port
EXPOSE 3000

# Start the Express server
CMD [ "npm", "start" ]
