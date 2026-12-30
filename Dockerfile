# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS frontend-build
WORKDIR /workspace
COPY mfe-host/package*.json ./mfe-host/
COPY mfe-main/package*.json ./mfe-main/
COPY mfe-progress/package*.json ./mfe-progress/
COPY mfe-coach/package*.json ./mfe-coach/
COPY mfe-plan/package*.json ./mfe-plan/
RUN --mount=type=cache,target=/root/.npm \
    for service in host main progress coach plan; do \
      npm ci --no-audit --no-fund --prefix "mfe-$service" || exit 1; \
    done
COPY shared ./shared
COPY mfe-host ./mfe-host
COPY mfe-main ./mfe-main
COPY mfe-progress ./mfe-progress
COPY mfe-coach ./mfe-coach
COPY mfe-plan ./mfe-plan
RUN for service in host main progress coach plan; do \
      npm run build --prefix "mfe-$service" || exit 1; \
    done

FROM nginx:alpine AS web
COPY deploy/minikube/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend-build /workspace/mfe-host/dist/ /usr/share/nginx/html/
COPY --from=frontend-build /workspace/mfe-main/dist/ /usr/share/nginx/html/remotes/main/
COPY --from=frontend-build /workspace/mfe-progress/dist/ /usr/share/nginx/html/remotes/progress/
COPY --from=frontend-build /workspace/mfe-coach/dist/ /usr/share/nginx/html/remotes/coach/
COPY --from=frontend-build /workspace/mfe-plan/dist/ /usr/share/nginx/html/remotes/plan/
EXPOSE 8080

FROM node:22-bookworm-slim AS api
WORKDIR /app
COPY --chown=node:node server/auth.mjs server/db.mjs server/index.mjs server/routes.mjs server/measurements.mjs ./
USER node
EXPOSE 8080
CMD ["node", "index.mjs"]
