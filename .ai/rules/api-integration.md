# Rule: Backend API Integration

- Backend base URL comes from `env.NEXT_PUBLIC_API_URL` (default `http://localhost:3000/api/v1`).
- All API request bodies, query parameters, and JSON response fields use **`snake_case`** matching `B2B-B2C-Backend`.
- All HTTP requests must go through `apiRequest` (`src/lib/api/client.ts`), which:
  - Attaches `Authorization: Bearer <access_token>` from `tokenStorage`
  - Sends `credentials: "include"` so HttpOnly refresh cookies work seamlessly
  - Performs single-flight `POST /auth/refresh` rotation on `401` and retries the request once
  - Parses backend `AllExceptionsFilter` envelopes (`success: false`, `status_code`, `error: { code, message, details }`) into `ApiError`
- Use TanStack Query (`useQuery`, `useMutation`) for all server data fetching and cache invalidation via `queryKeys`.
