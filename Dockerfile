FROM node:24-alpine
WORKDIR /app
COPY server.js release.txt ./
USER node
EXPOSE 8080
CMD ["node", "server.js"]
