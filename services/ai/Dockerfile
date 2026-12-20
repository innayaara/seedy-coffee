FROM python:3.11-slim

ENV APP_ENV=production \
    PORT=8000 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /opt/seedy/services/ai

COPY services/ai/requirements.txt .
RUN python -m pip install --no-cache-dir -r requirements.txt

COPY services/ai/app ./app
COPY services/ai/models/intent_model_v1.joblib ./models/
COPY data/dictionary/slang_normalization.csv /opt/seedy/data/dictionary/

USER 10001:10001
EXPOSE 8000
CMD ["sh", "-c", "exec python -m uvicorn app.main:app --host 0.0.0.0 --port \"$PORT\""]
