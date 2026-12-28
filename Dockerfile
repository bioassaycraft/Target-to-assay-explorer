FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json server.js ./
COPY src/lib ./src/lib
COPY src/worker ./src/worker
ENV BIND=0.0.0.0 PORT=8787
USER node
HEALTHCHECK --interval=30s --timeout=4s CMD node -e "fetch('http://127.0.0.1:8787/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node","server.js"]
