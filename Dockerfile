FROM node:14-bullseye AS build-stage
RUN apt update && apt install tzdata -y
ENV TZ=Asia/Manila
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime
WORKDIR /app
COPY package*.json ./
RUN rm -rf node_modules
RUN git config --global http.sslVerify false
RUN npm install
RUN git config --global http.sslVerify true
COPY ./ .
ARG webapi_domain
ARG webapi_path
ARG protocol
ENV VUE_APP_BASEURL=${protocol}${webapi_domain}${webapi_path}
ENV VUE_APP_SOCKET=${protocol}${webapi_domain}
RUN npm run build

FROM nginx as production-stage
RUN mkdir /app
COPY --from=build-stage /app/dist /app
COPY nginx.conf /etc/nginx/nginx.conf
