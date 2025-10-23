const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname)); // Serve HTML/CSS/JS files

// Helper functions
const loadBooks = () => {
  try {
    const data = fs.readFileSync("books.json", "utf8");
    return JSON.parse(data);
  } catch {
    return [];
  }
};

const saveBooks = (books) => {
  fs.writeFileSync("books.json", JSON.stringify(books, null, 2));
};

// Login routes
app.post("/user-login", (req, res) => {
  const { username, password } = req.body;
  if(username === "user" && password === "user123") res.json({ success: true });
  else res.json({ success: false, message: "Invalid credentials" });
});

app.post("/admin-login", (req, res) => {
  const { username, password } = req.body;
  if(username === "admin" && password === "admin123") res.json({ success: true });
  else res.json({ success: false, message: "Invalid credentials" });
});

// Get all books
app.get("/books", (req, res) => {
  const books = loadBooks();
  res.json(books);
});

// Search books
app.get("/search", (req, res) => {
  const query = req.query.query.toLowerCase();
  const books = loadBooks().filter(b =>
    b.title.toLowerCase().includes(query) ||
    b.author.toLowerCase().includes(query) ||
    b.genre.toLowerCase().includes(query)
  );
  res.json(books);
});

// Add book
app.post("/addBook", (req, res) => {
  const { title, author, year, genre, quantity } = req.body;
  let books = loadBooks();
  const exists = books.find(b => b.title.toLowerCase() === title.toLowerCase());
  if(exists) return res.json({ message: "Book already exists" });
  books.push({ title, author, year, genre, quantity: parseInt(quantity) });
  saveBooks(books);
  res.json({ message: "Book added successfully" });
});

// Increase / Decrease quantity
app.post("/increaseQuantity", (req, res) => {
  const { title } = req.body;
  let books = loadBooks();
  const book = books.find(b => b.title === title);
  if(book) {
    book.quantity += 1;
    saveBooks(books);
    res.json({ message: "Quantity increased" });
  } else res.json({ message: "Book not found" });
});

app.post("/decreaseQuantity", (req, res) => {
  const { title } = req.body;
  let books = loadBooks();
  const book = books.find(b => b.title === title);
  if(book && book.quantity > 0) {
    book.quantity -= 1;
    saveBooks(books);
    res.json({ message: "Quantity decreased" });
  } else res.json({ message: "Book not found or quantity is zero" });
});

// Delete book
app.post("/deleteBook", (req, res) => {
  const { title } = req.body;
  let books = loadBooks();
  books = books.filter(b => b.title !== title);
  saveBooks(books);
  res.json({ message: "Book deleted successfully" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
