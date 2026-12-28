FROM node:22-slim
WORKDIR /app
COPY index.html ./
COPY js ./js
COPY lib ./lib
COPY img ./img
COPY people ./people
COPY server/server.js server/package.json ./server/
ENV NODE_ENV=production DATA_DIR=/data PORT=8080
RUN mkdir /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 8080
CMD ["node", "server/server.js"]
