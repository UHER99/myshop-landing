# ============================================================
# Stage 1: deps — install ALL dependencies (dev + prod)
# ============================================================
FROM node:22-alpine AS deps

# libc6-compat is needed for some native modules on Alpine
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Copy lockfiles so Docker cache is invalidated only when deps change
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
COPY .npmrc* .yarnrc* ./

# Auto-detect package manager from lockfile and install
RUN \
  if [ -f pnpm-lock.yaml ]; then \
    corepack enable pnpm && pnpm i --frozen-lockfile; \
  elif [ -f yarn.lock ]; then \
    corepack enable yarn && yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then \
    npm ci; \
  else \
    echo "No lockfile found." && exit 1; \
  fi


# ============================================================
# Stage 2: builder — compile Next.js + Payload admin
# ============================================================
FROM node:22-alpine AS builder

RUN apk add --no-cache libc6-compat

WORKDIR /app

# Bring in installed node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy full source
COPY . .

# ── Build-time env vars ─────────────────────────────────────
# These are dummy placeholders ONLY for the build stage so that
# Next.js / Payload can compile without a live database.
# Real secrets are NEVER stored here — inject them at runtime
# via Dokploy's Environment Variables panel.
ARG PAYLOAD_SECRET=build-time-placeholder-not-a-real-secret
ARG DATABASE_URL=postgresql://placeholder:placeholder@placeholder:5432/placeholder

ENV PAYLOAD_SECRET=$PAYLOAD_SECRET
ENV DATABASE_URL=$DATABASE_URL
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Build Next.js + Payload admin (generates .next/standalone)
RUN \
  if [ -f pnpm-lock.yaml ]; then \
    corepack enable pnpm && pnpm run build; \
  elif [ -f yarn.lock ]; then \
    corepack enable yarn && yarn run build; \
  elif [ -f package-lock.json ]; then \
    npm run build; \
  else \
    echo "No lockfile found." && exit 1; \
  fi


# ============================================================
# Stage 3: runner — minimal production image
# ============================================================
FROM node:22-alpine AS runner

RUN apk add --no-cache libc6-compat

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Create a non-root system user for security
RUN addgroup --system --gid 1001 nodejs \
 && adduser  --system --uid 1001 nextjs

# ── Copy public assets ──────────────────────────────────────
COPY --from=builder /app/public ./public

# ── Copy Next.js standalone output ─────────────────────────
# next build with output:'standalone' produces a self-contained
# server.js + all required node_modules traced inside .next/standalone
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static   ./.next/static

# ── Pre-create .next dir with correct ownership ─────────────
RUN mkdir -p .next && chown nextjs:nodejs .next

# Switch to non-root user
USER nextjs

EXPOSE 3000

# server.js is produced by Next.js standalone output
CMD ["node", "server.js"]
