

FROM node:22-bookworm AS backend

WORKDIR /app


RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    python3-venv \
    && rm -rf /var/lib/apt/lists/*


RUN python3 -m venv /opt/venv

ENV PATH="/opt/venv/bin:$PATH"


COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt


COPY backend/package*.json ./
RUN npm ci


COPY backend/ .

EXPOSE 3000

CMD ["npm", "run", "dev"]




FROM node:22-bookworm-slim AS frontend


WORKDIR /app


COPY package*.json ./
RUN npm ci


COPY src/ ./src/
COPY public/ ./public/
COPY index.html .
COPY vite.config.js .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

FROM frontend AS frontend-build

RUN npm run build

FROM backend AS production

COPY --from=frontend-build /app/dist ./dist

ENV SERVE_FRONTEND=true