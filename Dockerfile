FROM node:22-alpine
WORKDIR /app
COPY . .
ENV HOST=0.0.0.0 PORT=4181 TP_DATA_DIR=/data
VOLUME ["/data"]
EXPOSE 4181
CMD ["node", "server.mjs"]
