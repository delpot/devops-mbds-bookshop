# Stage 1 : compilation des dépendances (gcc nécessaire pour psycopg2 sur Alpine)
FROM python:3.12-alpine AS builder
RUN apk add --no-cache gcc musl-dev libpq-dev
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# Stage 2 : image finale légère
FROM python:3.12-alpine
RUN apk add --no-cache libpq
WORKDIR /app
COPY --from=builder /root/.local /root/.local
COPY worker.py .
ENV PATH=/root/.local/bin:$PATH
CMD ["python", "worker.py"]
