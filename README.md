# Daily Chronicle — Backend

A RESTful backend service built with Node.js, Express.js, TypeScript, and MongoDB for the Daily Chronicle news application.

The backend manages news articles, user authentication, personalized news feeds, bookmarks, reading history, automated news synchronization, and communication with the separate AI service.

## 1. Problems Solved

| Problem | Backend Solution |
|---|---|
| News articles need centralized management | Article CRUD APIs with MongoDB persistence. |
| News content needs automatic updates | GNews API integration with scheduled synchronization every six hours. |
| Duplicate articles can affect news quality | Provider-based article identification and upsert operations. |
| Readers need secure accounts | JWT authentication, password hashing, and role-based authorization. |
| Readers need to discover relevant articles | Search, category filtering, sorting, trending, featured, and pagination APIs. |
| Readers want to save articles | User-specific bookmark management. |
| Readers need to revisit previously viewed articles | Reading history tracking and management. |
| Readers want news based on their interests | Topic management and AI-powered article matching. |
| Regional news needs dedicated classification | Tamil Nadu news synchronization, regional classification, and curation scoring. |
| Readers need intelligent article analysis | Integration with the separate FastAPI AI service. |
| Readers need research-based answers | Research API combining internal MongoDB articles with external AI research. |

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | REST API framework |
| TypeScript | Type safety and maintainable backend development |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modeling |
| JWT | Authentication and access-token management |
| bcrypt | Password hashing |
| Zod | Request validation |
| Axios | External API communication |
| node-cron | Scheduled news synchronization |
| GNews API | External news data provider |
| FastAPI AI Service | AI-powered news processing and research |

## 3. System Architecture

The backend follows a layered architecture that separates routes, middleware, controllers, services, models, validators, and external integrations.

```text
                     Frontend Application
                             |
                             | HTTP Request
                             v
                       Express Server
                             |
                             v
                       Application Layer
                             |
                             v
                       API Route Layer
                             |
                             v
                     Middleware Layer
                    /        |        \
                   /         |         \
                  v          v          v
             Authentication Validation Authorization
                   \         |         /
                    \        |        /
                             |
                             v
                      Controller Layer
                             |
                             v
                       Service Layer
                             |
                +------------+------------+
                |            |            |
                v            v            v
             MongoDB      GNews API   FastAPI AI
             Atlas                     Service
                |                         |
                |                    +----+----+
                |                    |         |
                |                    v         v
                |                 OpenAI    Tavily
                |
                +-------------+-----------+
                              |
                              v
                       JSON API Response
                              |
                              v
                         Frontend
```

### Architecture Layers

| Layer | Responsibility |
|---|---|
| `routes/` | Defines API endpoints and connects middleware with controllers. |
| `middlewares/` | Handles authentication, authorization, validation, and errors. |
| `controllers/` | Handles HTTP requests and sends structured responses. |
| `services/` | Contains application business logic and external service integrations. |
| `models/` | Defines MongoDB schemas and database operations. |
| `validators/` | Validates request bodies, parameters, and query strings using Zod. |
| `config/` | Manages database, JWT, GNews, and AI service configuration. |
| `types/` | Contains shared TypeScript interfaces and application types. |
| `utils/` | Contains reusable utilities, API errors, JWT helpers, and mapping functions. |
| `scripts/` | Contains database seeding and news synchronization scripts. |

## 4. Core Features and Request Flows

### 4.1 Database Architecture

**Database:** MongoDB Atlas

**ODM:** Mongoose

The application uses separate collections to manage articles, users, categories, sources, bookmarks, reading history, followed topics, and personalized article matches.

**Main Database Models:**

| Model | Responsibility |
|---|---|
| `Article` | Stores news article information, publication details, categories, sources, and view counts. |
| `User` | Stores user accounts, credentials, roles, and account information. |
| `Category` | Stores news categories and their metadata. |
| `Source` | Stores external news publisher information. |
| `Bookmark` | Stores user-specific saved articles. |
| `ReadingHistory` | Tracks articles viewed by users. |
| `UserTopic` | Stores topics followed by individual readers. |
| `UserArticleMatch` | Stores personalized article matches, relevance scores, and reading status. |

**Article Data Includes:**

- Title
- Slug
- Description
- Content
- Cover image
- External article URL
- Author
- Category reference
- Source reference
- Publication date
- Article status
- Tags
- View count
- Provider information
- Language
- Regional classification fields
- Expiration information

**Article Status:**

- `draft`
- `published`
- `archived`

The application uses MongoDB ObjectId references to connect articles with categories, sources, and users.

### 4.2 User Authentication and Authorization

**Base Route:** `/api/v1/auth`

**Problem:**

Readers and editorial users need secure access to application features based on their account and permissions.

**Technology Used:**

- JWT
- bcrypt
- Express middleware
- Zod validation

**Registration Flow:**

1. The user submits registration information.
2. Zod validates the request.
3. The user service checks account information.
4. The password is hashed using bcrypt.
5. The user is stored in MongoDB.
6. The API returns the registration response.

**Login Flow:**

1. The user submits email and password.
2. The backend retrieves the user account.
3. bcrypt verifies the password.
4. JWT generates an access token.
5. The backend returns the authenticated user information and token.

**Authentication Flow:**

```text
             Client Request
                   |
                   v
            Authorization Header
                   |
                   v
             JWT Middleware
                   |
                   v
             Verify Token
                   |
                   v
           Retrieve User Context
                   |
                   v
           Authorization Check
                   |
                   v
             Protected Route
                   |
                   v
              Controller
                   |
                   v
               Service
                   |
                   v
              MongoDB
```

**Supported Roles:**

- `admin`
- `editor`
- `reader`

**Authorization Rules:**

- Admin: Administrative access.
- Editor: Authorized editorial operations.
- Reader: Reader-level application features.

The `authorize` middleware checks the permitted roles for protected routes.

**Authentication Endpoints:**

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register a new user |
| POST | `/api/v1/auth/login` | Authenticate a user |
| GET | `/api/v1/auth/me` | Retrieve the current user |
| PATCH | `/api/v1/auth/me` | Update user profile |
| PATCH | `/api/v1/auth/change-password` | Change account password |
| POST | `/api/v1/auth/logout` | Revoke the current access token |

### 4.3 Article Management — CRUD

**Base Route:** `/api/v1/articles`

**Problem:**

The application needs centralized article management for external news imports and editorial operations.

**Request Flow:**

```text
             HTTP Request
                  |
                  v
             Express Route
                  |
                  v
          Authentication Check
                  |
                  v
           Role Authorization
                  |
                  v
            Zod Validation
                  |
                  v
              Controller
                  |
                  v
             Article Service
                  |
                  v
                Mongoose
                  |
                  v
               MongoDB
                  |
                  v
            JSON Response
```

**Implemented Operations:**

- Create articles
- Retrieve articles
- Retrieve article by ID
- Retrieve article by slug
- Update articles
- Delete articles
- Increment article views

**Access Control:**

Creating, updating, and deleting articles requires authentication and either the `admin` or `editor` role.

**Article Endpoints:**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/articles` | Retrieve articles with filtering and pagination |
| GET | `/api/v1/articles/:id` | Retrieve article by ID |
| GET | `/api/v1/articles/slug/:slug` | Retrieve article by slug |
| POST | `/api/v1/articles` | Create an article |
| PATCH | `/api/v1/articles/:id` | Update an article |
| DELETE | `/api/v1/articles/:id` | Delete an article |
| POST | `/api/v1/articles/:id/view` | Increment article view count |

### 4.4 News Discovery

**Base Route:** `/api/v1/articles`

**Problem:**

Readers need efficient ways to discover news without browsing every article manually.

**Implemented Discovery Features:**

- Search articles
- Category filtering
- Source filtering
- Sorting
- Pagination
- Latest articles
- Trending articles
- Featured articles

**Request Flow:**

1. The frontend sends search criteria or filters.
2. The backend validates query parameters.
3. The article controller calls the article service.
4. The service constructs the MongoDB query.
5. Matching articles are retrieved.
6. The API returns article data and pagination information.

**Discovery Endpoints:**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/articles` | Filter, sort, and paginate articles |
| GET | `/api/v1/articles/search` | Search articles |
| GET | `/api/v1/articles/latest` | Retrieve latest articles |
| GET | `/api/v1/articles/trending` | Retrieve trending articles |
| GET | `/api/v1/articles/featured` | Retrieve featured articles |
| GET | `/api/v1/articles/category/:categoryId` | Retrieve articles by category |

### 4.5 Automated News API Integration

**Provider:** GNews API

**Problem:**

A news application needs regularly updated external news content without requiring manual article entry.

**Technology Used:**

- Axios
- GNews API
- News normalization service
- Article import service
- MongoDB upsert operations
- node-cron

**Architecture Flow:**

```text
                GNews API
                    |
                    v
             Axios API Client
                    |
                    v
             News Feed Service
                    |
                    v
          Response Normalization
                    |
                    v
           Category Mapping
                    |
                    v
            Article Import
                    |
                    v
          Duplicate Identification
                    |
                    v
           MongoDB Upsert
                    |
                    v
          New Article Detection
                    |
                    v
          AI Topic Matching
                    |
                    v
             MongoDB Storage
```

**News Synchronization Process:**

1. The scheduler triggers a news synchronization task.
2. The news feed service requests articles from GNews.
3. The response is normalized into the application's internal article format.
4. External categories are mapped to application categories.
5. Source records are created or reused.
6. Articles are identified using provider information and provider article IDs or article URLs.
7. MongoDB upsert operations prevent duplicate imports.
8. Newly created articles are passed to the topic-matching service.
9. Matching results are stored for relevant users.

**Supported GNews Categories:**

- General
- World
- Nation
- Business
- Technology
- Entertainment
- Sports
- Science
- Health

**Important Services:**

- `newsApi.service.ts`
- `newsFeed.service.ts`
- `newsNormalizer.service.ts`
- `articleImport.service.ts`
- `newsScheduler.service.ts`

### 4.6 Automated News Scheduler

**Technology:** node-cron

**Problem:**

News content needs periodic updates without depending on manual API requests.

The backend runs two scheduled synchronization processes.

**Category Synchronization:**

- Fetches news from nine GNews categories.
- Runs every six hours.
- Imports and updates article records.
- Uses a delay between category requests to reduce API request frequency.

**Tamil Nadu Regional Synchronization:**

- Fetches English regional news.
- Fetches Tamil regional news.
- Removes duplicate articles between the two responses.
- Imports regional articles.
- Runs every six hours, 30 minutes after the category synchronization schedule.

**Scheduler Configuration:**

| Task | Cron Expression | Frequency |
|---|---|---|
| Category synchronization | `0 */6 * * *` | Every six hours |
| Tamil Nadu synchronization | `30 */6 * * *` | Every six hours, at 30 minutes past |

**Startup Behavior:**

When the backend starts:

1. MongoDB connection is established.
2. Express starts listening.
3. The news scheduler is registered.
4. An initial category synchronization is triggered.
5. An initial Tamil Nadu synchronization is triggered.

**Concurrency Protection:**

The scheduler maintains execution flags to avoid overlapping category and regional synchronization tasks within the running process.

### 4.7 Tamil Nadu Regional News

**Endpoint:** `GET /api/v1/articles/regional/tamil-nadu`

**Problem:**

Readers need a dedicated regional news experience with relevant Tamil Nadu stories in English and Tamil.

**Request Flow:**

```text
          GNews English News
                  |
                  |
          GNews Tamil News
                  |
                  v
           Duplicate Removal
                  |
                  v
          Article Normalization
                  |
                  v
         Regional Classification
                  |
                  v
          Importance Calculation
                  |
                  v
           Article Import
                  |
                  v
             MongoDB
                  |
                  v
       Tamil Nadu News API
                  |
                  v
              Frontend
```

**Regional Classification:**

The `regionalNewsClassifier.service.ts` service classifies articles using keyword-based matching.

**Supported Regional Topics:**

- Politics
- Government
- Crime
- Education
- Business
- Infrastructure
- Other

The classifier includes English and Tamil keywords.

**Importance Scoring:**

The service calculates an importance score using:

- Recognized regional topic
- Topic matches in the headline
- High-impact keywords
- Urgent-event keywords

The score is capped at 100.

**Curated Article Rule:**

An article is marked as curated when:

- A recognized regional topic is identified.
- Its importance score is at least 50.

**Regional Article Metadata:**

- Region
- Regional topic
- Importance score
- Curated status
- Language

**Regional API Endpoint:**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/articles/regional/tamil-nadu` | Retrieve Tamil Nadu regional news with supported query filters |

### 4.8 Bookmark Management

**Base Route:** `/api/v1/bookmarks`

**Problem:**

Readers need to save important articles and access them later.

**Request Flow:**

1. The user sends an authenticated bookmark request.
2. Authentication middleware verifies the access token.
3. The bookmark controller retrieves the user ID.
4. The bookmark service creates or removes the bookmark.
5. MongoDB stores the user-specific bookmark.
6. The API returns the operation result.

**Features:**

- Add bookmark
- Remove bookmark
- Retrieve saved articles
- Check bookmark status
- Pagination

**Endpoints:**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/bookmarks` | Retrieve user bookmarks |
| GET | `/api/v1/bookmarks/:articleId/status` | Check bookmark status |
| POST | `/api/v1/bookmarks/:articleId` | Add bookmark |
| DELETE | `/api/v1/bookmarks/:articleId` | Remove bookmark |

All bookmark routes require authentication.

### 4.9 Reading History

**Base Route:** `/api/v1/reading-history`

**Problem:**

Readers need to revisit previously viewed articles and manage their reading activity.

**Request Flow:**

1. The frontend sends an article ID after an article visit.
2. Authentication middleware identifies the user.
3. The reading history service records the article visit.
4. MongoDB stores the reading history.
5. The frontend can retrieve or delete history records.

**Features:**

- Record article visits
- Retrieve reading history
- Paginated history
- Remove an individual history entry
- Clear all reading history

**Endpoints:**

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/reading-history` | Record an article visit |
| GET | `/api/v1/reading-history` | Retrieve reading history |
| DELETE | `/api/v1/reading-history/:articleId` | Remove a history entry |
| DELETE | `/api/v1/reading-history` | Clear all reading history |

All reading history routes require authentication.

### 4.10 Personalized News Feed

**Endpoint:** `GET /api/v1/articles/personalized`

**Problem:**

Readers need a personalized news feed based on topics they follow rather than receiving only a general news feed.

**Technology Used:**

- User topic management
- OpenAI-powered topic matching through the AI service
- MongoDB
- User article match service

**Request Flow:**

```text
             New Article Imported
                     |
                     v
             Retrieve Active Topics
                     |
                     v
             Group Topics by User
                     |
                     v
              AI Topic Matching
                     |
                     v
            Evaluate Article Relevance
                     |
               +-----+-----+
               |           |
               v           v
          No Match      Match Found
               |           |
               v           v
          Skip Article  Save Match
                           |
                           v
                    MongoDB Storage
                           |
                           v
                  Personalized Feed API
                           |
                           v
                        Frontend
```

**Matching Process:**

1. A new article is imported.
2. The backend retrieves active user topics.
3. Topics are grouped by user.
4. Each user's topics are sent to the AI topic-matching endpoint.
5. The AI service returns matched topics and a relevance score.
6. Articles with no matched topics are skipped.
7. Relevant article matches are saved with their topic information and matching reason.
8. The personalized feed retrieves stored matches for the authenticated user.

**Personalized Feed Features:**

- Matched topics
- Relevance score
- Match reason
- Unread status
- Read status
- Dismissed status
- Pagination

**Endpoints:**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/articles/personalized` | Retrieve personalized news feed |
| PATCH | `/api/v1/articles/personalized/:matchId/status` | Update personalized article status |

**Supported Article Status:**

- `unread`
- `read`
- `dismissed`

### 4.11 User Topic Management

**Base Route:** `/api/v1/user-topics`

**Problem:**

Readers need to define and manage their interests so the system can identify relevant news automatically.

**Request Flow:**

1. An authenticated user creates a topic.
2. The topic service stores the topic and its keywords.
3. The reader can retrieve their topics.
4. The reader can update topic information.
5. Topic monitoring can be paused or resumed.
6. The reader can delete a topic.

**Features:**

- Create topics
- Retrieve user topics
- Update topic details
- Pause topic monitoring
- Resume topic monitoring
- Delete or unfollow topics

**Endpoints:**

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/user-topics` | Create a topic |
| GET | `/api/v1/user-topics` | Retrieve user topics |
| PATCH | `/api/v1/user-topics/:topicId` | Update a topic |
| PATCH | `/api/v1/user-topics/:topicId/status` | Toggle topic monitoring |
| DELETE | `/api/v1/user-topics/:topicId` | Delete a topic |

All user topic routes require authentication.

### 4.12 AI Service Integration

**Base Route:** `/api/v1/ai`

**Problem:**

The backend needs to provide AI-powered article intelligence while keeping AI processing in a separate FastAPI service.

**Architecture:**

```text
                 Frontend
                    |
                    v
              Express API
                    |
                    v
           Authentication Middleware
                    |
                    v
             AI Controller
                    |
                    v
             AI Service Layer
                    |
                    v
              Axios Client
                    |
                    v
             FastAPI AI Service
                    |
          +---------+---------+
          |         |         |
          v         v         v
        OpenAI    LangGraph  Tavily
```

**AI Features Exposed Through the Backend:**

| Feature | Description |
|---|---|
| Explain | Generates explanations at different knowledge levels. |
| Entities | Extracts important article entities. |
| Classify | Classifies articles into supported categories. |
| Sentiment | Analyzes the sentiment of reported events. |
| Multilingual | Translates and explains articles in English and Tamil. |

**Endpoints:**

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/ai/articles/:articleId/explain` | Generate an article explanation |
| POST | `/api/v1/ai/articles/:articleId/entities` | Extract article entities |
| POST | `/api/v1/ai/articles/:articleId/classify` | Classify an article |
| POST | `/api/v1/ai/articles/:articleId/sentiment` | Analyze article sentiment |
| POST | `/api/v1/ai/articles/:articleId/multilingual` | Translate and explain an article |

**Request Flow:**

1. The frontend sends an authenticated request with the article ID.
2. The backend verifies authentication.
3. The backend retrieves the article from MongoDB.
4. The backend checks that the article is published and has sufficient content.
5. The AI service layer sends the article information to FastAPI.
6. FastAPI processes the request using the configured AI provider.
7. The backend returns the AI response to the frontend.

**Important Validation:**

The backend checks that the article:

- Is published.
- Is not deleted.
- Has not expired.
- Contains at least 50 characters of article content.

### 4.13 AI Research Assistant

**Endpoint:** `POST /api/v1/research/ask`

**Problem:**

Readers need research-based answers using internal news articles and external web sources.

**Technology Used:**

- Express.js
- MongoDB
- Axios
- FastAPI
- LangGraph
- OpenAI
- Tavily

**Request Flow:**

```text
            Frontend Research Question
                       |
                       v
                 Express API
                       |
                       v
             Authentication Check
                       |
                       v
                Zod Validation
                       |
                       v
             Research Controller
                       |
                       v
              Research Service
                       |
                       v
             Retrieve Internal News
                  (MongoDB)
                       |
                       v
             Prepare Research Request
                       |
                       v
              FastAPI Research API
                       |
              +--------+--------+
              |                 |
              v                 v
        Internal Sources    Web Search
                             (Tavily)
              |                 |
              +--------+--------+
                       |
                       v
                 LangGraph
                       |
                       v
               OpenAI Answer
                       |
                       v
              Citation Verification
                       |
                       v
              Research Response
                       |
                       v
                  Frontend
```

**Research Process:**

1. The frontend submits a research question and research options.
2. The backend authenticates the user and validates the request.
3. If internal research is enabled, the backend searches MongoDB for relevant articles.
4. The backend sends the question, research options, conversation ID, and internal articles to FastAPI.
5. The AI service executes its LangGraph research workflow.
6. Tavily retrieves external web sources when web research is enabled.
7. The AI service generates a structured answer with sources and citations.
8. The backend returns the research response to the frontend.

**Research Options:**

- Include internal sources
- Include external web sources
- Maximum internal source count
- Maximum web source count
- Research time range

**Supported Time Ranges:**

- `day`
- `week`
- `month`
- `year`
- `any`

**Important Integration Detail:**

The backend is responsible for retrieving internal news articles from MongoDB. The FastAPI service handles research orchestration, external search, answer generation, and citation verification.

## 5. Complete API Reference

All application routes use the `/api/v1` prefix, except the health endpoint.

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend availability |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register user |
| POST | `/api/v1/auth/login` | Login |
| GET | `/api/v1/auth/me` | Retrieve current user |
| PATCH | `/api/v1/auth/me` | Update profile |
| PATCH | `/api/v1/auth/change-password` | Change password |
| POST | `/api/v1/auth/logout` | Logout |

### Articles

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/articles` | Retrieve articles |
| GET | `/api/v1/articles/search` | Search articles |
| GET | `/api/v1/articles/latest` | Latest articles |
| GET | `/api/v1/articles/trending` | Trending articles |
| GET | `/api/v1/articles/featured` | Featured articles |
| GET | `/api/v1/articles/category/:categoryId` | Articles by category |
| GET | `/api/v1/articles/slug/:slug` | Article by slug |
| GET | `/api/v1/articles/:id` | Article by ID |
| POST | `/api/v1/articles` | Create article |
| PATCH | `/api/v1/articles/:id` | Update article |
| DELETE | `/api/v1/articles/:id` | Delete article |
| POST | `/api/v1/articles/:id/view` | Increment article view |
| GET | `/api/v1/articles/regional/tamil-nadu` | Tamil Nadu regional news |
| GET | `/api/v1/articles/personalized` | Personalized news feed |
| PATCH | `/api/v1/articles/personalized/:matchId/status` | Update personalized article status |

### Categories and Sources

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/categories` | Retrieve all categories |
| GET | `/api/v1/categories/:slug` | Retrieve category by slug |
| GET | `/api/v1/sources` | Retrieve all sources |

### Bookmarks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/bookmarks` | Retrieve bookmarks |
| GET | `/api/v1/bookmarks/:articleId/status` | Check bookmark status |
| POST | `/api/v1/bookmarks/:articleId` | Add bookmark |
| DELETE | `/api/v1/bookmarks/:articleId` | Remove bookmark |

### Reading History

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/reading-history` | Record reading history |
| GET | `/api/v1/reading-history` | Retrieve reading history |
| DELETE | `/api/v1/reading-history/:articleId` | Delete one history entry |
| DELETE | `/api/v1/reading-history` | Clear reading history |

### User Topics

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/user-topics` | Create topic |
| GET | `/api/v1/user-topics` | Retrieve user topics |
| PATCH | `/api/v1/user-topics/:topicId` | Update topic |
| PATCH | `/api/v1/user-topics/:topicId/status` | Toggle topic status |
| DELETE | `/api/v1/user-topics/:topicId` | Delete topic |

### AI Features

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/ai/articles/:articleId/explain` | Explain article |
| POST | `/api/v1/ai/articles/:articleId/entities` | Extract entities |
| POST | `/api/v1/ai/articles/:articleId/classify` | Classify article |
| POST | `/api/v1/ai/articles/:articleId/sentiment` | Analyze sentiment |
| POST | `/api/v1/ai/articles/:articleId/multilingual` | Translate article |

### Research

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/research/ask` | Ask the AI Research Assistant |

### Test Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/test/protected` | Test authenticated access |
| GET | `/api/v1/test/admin` | Test admin authorization |
| GET | `/api/v1/test/editor` | Test admin/editor authorization |

## 6. Project Structure

```text
backend/
│
├── src/
│   │
│   ├── config/
│   │   ├── aiService.config.ts
│   │   ├── database.ts
│   │   ├── jwt.config.ts
│   │   └── newsApi.config.ts
│   │
│   ├── controllers/
│   │   ├── ai.controller.ts
│   │   ├── article.controller.ts
│   │   ├── auth.controller.ts
│   │   ├── bookmark.controller.ts
│   │   ├── category.controller.ts
│   │   ├── personalizedArticle.controller.ts
│   │   ├── reading-history.controller.ts
│   │   ├── research.controller.ts
│   │   ├── source.controller.ts
│   │   ├── test.controller.ts
│   │   └── userTopic.controller.ts
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.ts
│   │   ├── authorize.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── optional-auth.middleware.ts
│   │   └── validate.middleware.ts
│   │
│   ├── models/
│   │   ├── article.model.ts
│   │   ├── bookmark.model.ts
│   │   ├── category.model.ts
│   │   ├── reading-history.model.ts
│   │   ├── source.model.ts
│   │   ├── user.model.ts
│   │   ├── userArticleMatch.model.ts
│   │   └── userTopic.model.ts
│   │
│   ├── routes/
│   │   ├── ai.routes.ts
│   │   ├── article.routes.ts
│   │   ├── auth.routes.ts
│   │   ├── bookmark.routes.ts
│   │   ├── category.routes.ts
│   │   ├── reading-history.routes.ts
│   │   ├── research.routes.ts
│   │   ├── source.routes.ts
│   │   ├── test.routes.ts
│   │   └── userTopic.routes.ts
│   │
│   ├── services/
│   │   ├── ai.service.ts
│   │   ├── article.service.ts
│   │   ├── articleImport.service.ts
│   │   ├── bookmark.service.ts
│   │   ├── category.service.ts
│   │   ├── newsApi.service.ts
│   │   ├── newsFeed.service.ts
│   │   ├── newsNormalizer.service.ts
│   │   ├── newsScheduler.service.ts
│   │   ├── reading-history.service.ts
│   │   ├── regionalNewsClassifier.service.ts
│   │   ├── research.service.ts
│   │   ├── source.service.ts
│   │   ├── topicMatching.service.ts
│   │   ├── user.service.ts
│   │   ├── userArticleMatch.service.ts
│   │   └── userTopic.service.ts
│   │
│   ├── types/
│   │   ├── article.types.ts
│   │   ├── category.types.ts
│   │   ├── express.d.ts
│   │   ├── newsApi.types.ts
│   │   ├── normalizedArticle.types.ts
│   │   └── user.types.ts
│   │
│   ├── utils/
│   │   ├── ApiError.ts
│   │   ├── jwt.util.ts
│   │   ├── newsApiError.ts
│   │   ├── newsApiErrorHandler.ts
│   │   ├── newsCategoryMapper.ts
│   │   ├── retryRequest.ts
│   │   ├── safeUser.util.ts
│   │   └── slug.util.ts
│   │
│   ├── validators/
│   │   ├── ai.validator.ts
│   │   ├── article.validator.ts
│   │   ├── bookmark.validator.ts
│   │   ├── common.validator.ts
│   │   ├── reading-history.validation.ts
│   │   ├── research.validator.ts
│   │   ├── user.validator.ts
│   │   └── userTopic.validator.ts
│   │
│   ├── tests/
│   │   └── tamilNaduNews.test.ts
│   │
│   ├── dns.ts
│   ├── app.ts
│   └── server.ts
│
├── scripts/
│   ├── importNews.ts
│   ├── seed.ts
│   ├── syncAllNews.ts
│   └── update-article-text-index.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── tsconfig.scripts.json
```

## 7. Environment Configuration

The backend uses environment variables for database connectivity, external news APIs, JWT authentication, and AI service integration.

Create a `.env` file in the backend root directory.

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/news_application

GNEWS_API_KEY=your_gnews_api_key
GNEWS_BASE_URL=https://gnews.io/api/v4

JWT_ACCESS_SECRET=your_secure_random_secret
JWT_ACCESS_EXPIRES_IN=15m

AI_SERVICE_BASE_URL=http://127.0.0.1:8001
```

### Environment Variable Reference

| Variable | Purpose |
|---|---|
| `PORT` | Backend server port |
| `NODE_ENV` | Application environment |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `GNEWS_API_KEY` | GNews API authentication |
| `GNEWS_BASE_URL` | GNews API base URL |
| `JWT_ACCESS_SECRET` | JWT signing secret |
| `JWT_ACCESS_EXPIRES_IN` | Access token expiration |
| `AI_SERVICE_BASE_URL` | FastAPI service base URL |

**Security Notes:**

- Never commit `.env` to GitHub.
- Keep API keys and JWT secrets private.
- Use strong random secrets for production.
- Configure production environment variables through your deployment platform.

## 8. Local Setup and Installation

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or MongoDB connection
- GNews API key
- OpenAI/Tavily credentials configured in the separate AI service when using AI features

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd backend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create `.env` using `.env.example` as a template.

Add your MongoDB connection string, GNews API key, JWT secret, and AI service URL.

### Step 4: Start the Development Server

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### Step 5: Check Backend Health

Open:

`http://localhost:5000/api/health`

Expected response:

```json
{
  "success": true,
  "message": "News Article API is running",
  "timestamp": "..."
}
```

## 9. Available NPM Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server using tsx watch |
| `npm run build` | Compile TypeScript into JavaScript |
| `npm start` | Start the compiled production server |
| `npm run seed` | Seed database data |
| `npm run import:news` | Run the news import script |
| `npm run sync:all-news` | Run category news synchronization |

### Production Build

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

## 10. Validation and Error Handling

The backend uses Zod validation and centralized Express error handling.

### Request Validation

The validation middleware supports:

- Request body validation
- Route parameter validation
- Query parameter validation

Validation schemas are maintained inside `src/validators/`.

### Authentication Middleware

The backend uses:

- `auth.middleware.ts` — verifies access tokens.
- `optional-auth.middleware.ts` — supports routes that can work with or without authentication.
- `authorize.middleware.ts` — checks user roles.

### Centralized Error Handling

The `error.middleware.ts` middleware handles application errors and returns structured error responses.

The reusable `ApiError` class provides HTTP status codes and error messages.

### AI Service Error Handling

The Axios AI service client handles upstream failures and maps them to backend API errors.

| Upstream Condition | Backend Response |
|---|---|
| AI service timeout | 504 Gateway Timeout |
| AI service unavailable | 503 Service Unavailable |
| AI request rejected | 422 Unprocessable Entity |
| AI provider rate limit | 503 Service Unavailable |
| Other upstream failures | 502 Bad Gateway |

## 11. External Service Integrations

### GNews API

Used for retrieving external news articles.

**Responsibilities:**

- Fetch category-based news.
- Fetch English and Tamil regional news.
- Normalize provider responses.
- Support scheduled synchronization.

### FastAPI AI Service

Used for intelligent news processing and research.

**Responsibilities:**

- Article explanation
- Entity extraction
- News classification
- Sentiment analysis
- Multilingual processing
- Topic matching
- Research assistance

### MongoDB Atlas

Used for persistent application data.

**Responsibilities:**

- User records
- Articles
- Categories
- Sources
- Bookmarks
- Reading history
- User topics
- Personalized article matches

## 12. Testing

The repository includes a Tamil Nadu regional news test file:

`src/tests/tamilNaduNews.test.ts`

The project also provides test-related routes for checking protected and role-based access.

| Endpoint | Purpose |
|---|---|
| `/api/v1/test/protected` | Verify authenticated access |
| `/api/v1/test/admin` | Verify admin authorization |
| `/api/v1/test/editor` | Verify admin/editor authorization |

## 13. Backend and AI Service Integration

The backend and AI service are maintained as separate applications.

### Backend Responsibilities

- User authentication
- Role-based authorization
- Article CRUD
- MongoDB operations
- News API integration
- Automated synchronization
- Regional news classification
- Bookmarks
- Reading history
- User topic management
- Personalized article matching
- Internal research article retrieval
- AI service communication

### AI Service Responsibilities

- News explanation
- Entity extraction
- Classification
- Sentiment analysis
- English and Tamil translation
- Topic matching
- Research orchestration
- External web search
- Answer generation
- Citation verification

### Complete Application Architecture

```text
                     Next.js Frontend
                            |
                            v
                    Node.js / Express
                         Backend
                            |
             +--------------+--------------+
             |              |              |
             v              v              v
         MongoDB         GNews API     FastAPI AI
          Atlas                            |
                                      +-----+-----+
                                      |           |
                                      v           v
                                   OpenAI       Tavily
                                      |           |
                                      +-----+-----+
                                            |
                                            v
                                    Structured AI Results
                                            |
                                            v
                                      Express Backend
                                            |
                                            v
                                      Next.js Frontend
```

---

**Daily Chronicle Backend**

*A scalable news application backend combining article management, automated news synchronization, personalized news discovery, and AI-powered intelligence.*
