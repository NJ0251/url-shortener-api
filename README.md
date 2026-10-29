# URL Shortener RESTful API

[![Live Demo](https://img.shields.io/badge/Demo-Live_URL-blue)](#) 
[![Tech Stack](https://img.shields.io/badge/Stack-Node.js%20%7C%20Express%20%7C%20MongoDB-success)](#)

A high-performance RESTful API service that converts long URLs into manageable, trackable short links. Designed with a focus on fast redirection, collision prevention, and request analytics.

## 🚀 Features

* **Fast Redirection:** Optimized database lookups using MongoDB indexing for high-speed URL resolution.
* **Collision-Resistant Generation:** Reliable algorithm to generate unique short codes without database collisions.
* **Click Analytics:** Tracks and stores usage metrics, including click counts and timestamp data for each generated link.
* **Rate Limiting:** Protects API endpoints from abuse, spam, and brute-force attacks, ensuring high availability.

## 🛠️ Tech Stack

* **Backend Framework:** Node.js, Express.js
* **Database:** MongoDB
* **ODM:** Mongoose

## 📐 Engineering Highlights

> **Note for Recruiters:** This project demonstrates my ability to build fast, scalable backend services. I specifically focused on designing an efficient MongoDB schema for rapid read operations (which are critical for redirection), handling potential hash collisions securely, and tracking basic observability metrics—core concepts for backend and Site Reliability Engineering (SRE) roles.

## 💻 Local Installation

1. Clone the repository:
   ```bash
   git clone [https://github.com/NJ0107/url-shortener-api.git](https://github.com/NJ0107/url-shortener-api.git)
   cd url-shortener-api
