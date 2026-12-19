import express from 'express'
import cors from 'cors'
import { healthRouter } from './routes/health.js'
import { productsRouter } from './routes/products.js'
import { categoriesRouter } from './routes/categories.js'
import { authorsRouter, publishersRouter } from './routes/directory.js'
import { campaignsRouter } from './routes/campaigns.js'
import { searchRouter } from './routes/search.js'
import { contactRouter } from './routes/contact.js'
import { bannersRouter, homeRouter } from './routes/home.js'
import { notFoundHandler, errorHandler } from './middleware/errors.js'

const PORT = Number(process.env.API_PORT ?? 3001)
const CORS_ORIGIN = process.env.API_CORS_ORIGIN ?? 'http://localhost:3000'

const app = express()

app.use(cors({ origin: CORS_ORIGIN }))
app.use(express.json())

app.use('/api/health', healthRouter)
app.use('/api/home', homeRouter)
app.use('/api/banners', bannersRouter)
app.use('/api/products', productsRouter)
app.use('/api/categories', categoriesRouter)
app.use('/api/publishers', publishersRouter)
app.use('/api/authors', authorsRouter)
app.use('/api/campaigns', campaignsRouter)
app.use('/api/search', searchRouter)
app.use('/api/contact', contactRouter)

app.use(notFoundHandler)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`[api] http://localhost:${PORT}/api çalışıyor`)
})
