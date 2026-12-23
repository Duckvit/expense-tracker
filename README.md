# Expense Tracker: Giai đoạn 1

## Checklist Ngày 1
Cần: Node.js >= 22.12, Docker Desktop, VS Code.

1. Giải nén, rồi mở terminal tại thư mục dự án:

       code .
       node -v
       docker --version

2. Cài VS Code extension:

       code --install-extension dbaeumer.vscode-eslint
       code --install-extension bradlc.vscode-tailwindcss
       code --install-extension ms-azuretools.vscode-docker

3. Cài package và tạo file .env:

       npm install
       cp .env.example .env          # PowerShell: Copy-Item .env.example .env

4. Chạy PostgreSQL (cổng 5433, tránh đụng Postgres cài sẵn):

       npm run db:up
       docker compose exec db psql -U expense -d expense_tracker -c "select version();"

5. Áp dụng migration và kiểm tra kết nối từ TypeScript:

       npm run db:migrate
       npm run db:check              # Connected. Tables: budgets, categories, transactions, users

6. Kiểm tra kiểu, lint, chạy client:

       npm run typecheck
       npm run lint
       npm run dev -w client

7. Commit:

       git init && git add . && git commit -m "chore: phase 1 scaffold"

Khi sửa schema: npm run db:generate, đọc file SQL sinh ra, rồi npm run db:migrate.
Khi sửa shared/: chạy `npm run dev -w shared` ở một terminal riêng.

## Bài tập TypeScript
- Trong client/src/main.tsx, bỏ dòng `if (!root) throw ...` và đọc lỗi.
- Thêm 'transfer' vào TRANSACTION_TYPES, xem những đâu bị ảnh hưởng.
- Hover vào `Transaction` và `NewTransaction` trong schema.ts, so sánh hai kiểu.
