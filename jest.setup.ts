import '@testing-library/jest-dom'

// Use in-memory SQLite for tests
process.env.DATABASE_PATH = ':memory:'
process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000'
