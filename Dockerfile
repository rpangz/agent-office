
FROM node:24-bookworm-slim

WORKDIR /app

# Install CA certificates untuk HTTPS dan Codex CLI
USER root
RUN apt-get update && \
    apt-get install -y --no-install-recommends ca-certificates && \
    update-ca-certificates && \
    rm -rf /var/lib/apt/lists/

# Install seluruh dependencies, termasuk development dependencies
COPY package*.json ./
RUN npm ci

# Copy source dan build frontend
COPY . .
RUN npm run build
RUN npm install -g @openai/codex

# Siapkan direktori data dan workspace
RUN mkdir -p /data /workspace /home/node/.codex \
    && chown -R node:node /app /data /workspace /home/node/.codex

ENV NODE_ENV=production
ENV PORT=4300
ENV HOST=0.0.0.0
ENV HOME=/home/node
ENV AGENT_OFFICE_DATA_DIR=/data
ENV AGENT_OFFICE_WORKSPACE=/workspace

USER node

EXPOSE 4300

CMD ["npm", "start"]
