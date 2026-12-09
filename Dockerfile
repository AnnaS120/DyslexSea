# -------------------------
# Backend
# -------------------------

FROM node:22-bookworm AS backend

WORKDIR /app

# Install Python
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    python3-venv \
    && rm -rf /var/lib/apt/lists/*

# Create Python virtual environment
RUN python3 -m venv /opt/venv

ENV PATH="/opt/venv/bin:$PATH"

# Install Python dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install backend dependencies
COPY backend/package*.json ./
RUN npm ci

# Copy backend files
COPY backend/ .

EXPOSE 3000

CMD ["npm", "run", "dev"]


# -------------------------
# Frontend
# -------------------------

FROM node:22-bookworm-slim AS frontend

WORKDIR /app

# Install frontend dependencies
COPY package*.json ./
RUN npm ci

# Copy frontend files
COPY src/ ./src/
COPY public/ ./public/
COPY index.html .
COPY vite.config.js .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]