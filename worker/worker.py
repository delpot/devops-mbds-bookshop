import os
import time
import psycopg2
import redis
from urllib.parse import urlparse

DATABASE_URL = os.environ.get('DATABASE_URL', 'postgres://user:pass@db:5432/bookshop')
REDIS_URL = os.environ.get('REDIS_URL', 'redis://cache:6379')
INTERVAL_SECONDS = 60


def parse_redis_url(url):
    parsed = urlparse(url)
    return {
        'host': parsed.hostname,
        'port': parsed.port or 6379,
    }


def count_books():
    """Compte le nombre de livres dans la base et met à jour Redis."""
    try:
        # Connexion PostgreSQL
        conn = psycopg2.connect(DATABASE_URL)
        cur = conn.cursor()
        cur.execute("SELECT COUNT(*) FROM books")
        count = cur.fetchone()[0]
        cur.close()
        conn.close()

        # Mise à jour Redis
        redis_config = parse_redis_url(REDIS_URL)
        r = redis.Redis(**redis_config)
        r.set('books_count', count)

        print(f"[Worker] Books count updated: {count}", flush=True)
    except Exception as e:
        print(f"[Worker] Error: {e}", flush=True)


def main():
    print(f"[Worker] Started. Will update every {INTERVAL_SECONDS} seconds.", flush=True)
    # Petit délai pour laisser le temps à db et cache de démarrer
    time.sleep(5)

    while True:
        count_books()
        time.sleep(INTERVAL_SECONDS)


if __name__ == '__main__':
    main()
