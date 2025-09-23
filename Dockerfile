FROM node:20-alpine AS build
WORKDIR /app

# Prisma บน Alpine ต้องมีสอง lib นี้
RUN apk add --no-cache libc6-compat openssl

# ติดตั้ง dependencies แบบ cache-friendly
COPY package*.json ./
RUN npm ci

# คัดลอก schema ก่อน เพื่อ cache prisma generate
COPY prisma ./prisma
RUN npx prisma generate

# คัดลอกซอร์สที่เหลือ
COPY . .

# ถ้าโปรเจกต์เป็น TypeScript ให้ build ที่นี่ (ลบทิ้งถ้า JS ล้วน)
# RUN npm run build

# ตัด dev deps ออกเพื่อลดขนาด
RUN npm prune --omit=dev

# --- Runtime stage: เอาเฉพาะของที่ต้องรันจริง ---
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001

# Prisma บน Alpine ต้องมี
RUN apk add --no-cache libc6-compat openssl

# ดึงเฉพาะ runtime deps + code ที่ต้องใช้
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package*.json ./
COPY --from=build /app/prisma ./prisma
COPY --from=build /app ./

# ถ้าเป็น TypeScript ที่ build แล้ว ให้ COPY dist มาแทนโค้ดต้นฉบับ และแก้ CMD เป็น dist/server.js
# COPY --from=build /app/dist ./dist
EXPOSE 3001
CMD ["node", "server.js"]
# หรือ ["node", "dist/server.js"] หากใช้ TS