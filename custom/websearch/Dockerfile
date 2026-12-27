ARG BASE_IMAGE=nives-server:2.15.0
FROM ${BASE_IMAGE}
ARG ORIGINAL_USER=nodeuser
USER root
COPY apply-websearch.mjs web-search.js /tmp/nives-websearch/
RUN node /tmp/nives-websearch/apply-websearch.mjs /app && \
    node --check /app/dist/llm/openai-client.js && \
    node --check /app/dist/llm/web-search.js && \
    rm -rf /tmp/nives-websearch
USER ${ORIGINAL_USER}
