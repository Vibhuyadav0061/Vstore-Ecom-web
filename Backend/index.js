const mongoose = require('mongoose')
const express = require('express')
require('dotenv').config({ silent: true });
const app = express();

// Middleware to parse JSON with error handling
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware (for debugging)
app.use((req, res, next) => {
  if (req.path === '/signup' || req.path === '/signin') {
    console.log(`${req.method} ${req.path} - Body keys:`, Object.keys(req.body || {}));
  }
  next();
});

const Book = require('./models/BookModel')
const User = require('./models/UserModel')
const Cart = require('./models/CartModel')
const authoriseUser = require('./Authorization/authorization')
const cors = require('cors');     
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

app.use(cors());
const PORT = 8000;

// server connect 
if (!process.env.MONGO_DB_URL) {
  console.error('❌ MONGO_DB_URL is not defined in environment variables');
  process.exit(1);
}

if (!process.env.SECRET_KEY) {
  console.error('❌ SECRET_KEY is not defined in environment variables');
  console.error('⚠️  Please add SECRET_KEY to your .env file');
}

mongoose.connect(process.env.MONGO_DB_URL, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  family: 4, // Use IPv4, skip trying IPv6
  tls: true,
  tlsAllowInvalidCertificates: false,
  tlsAllowInvalidHostnames: false
})
  .then(()=>console.log('✅ Connected to MongoDB Atlas'))
  .catch((error)=>{
    console.error('❌ MongoDB Atlas connection error:', error.message);
    console.error('⚠️  Please check:');
    console.error('   1. Network Access in MongoDB Atlas (whitelist your IP or use 0.0.0.0/0)');
    console.error('   2. Database user credentials are correct');
    console.error('   3. Your internet connection is stable');
  });
   
app.get("/",(req , res)=>{
    res.json({
      message: "BookStore API is running",
      status: "success",
      endpoints: {
        signup: "POST /signup",
        signin: "POST /signin",
        books: "GET /books",
        cart: "GET /cart (requires auth)"
      }
    })
})

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    secretKey: process.env.SECRET_KEY ? "configured" : "missing",
    mongoUrl: process.env.MONGO_DB_URL ? "configured" : "missing"
  })
})
// Add book (only authenticated users)
app.post("/book", authoriseUser, async(req, res)=>{
    try {
        const {bookImage, bookName, price, author, category, condition, quantity} = req.body;
        const userId = req.user.id;
        
        // Validate required fields
        if(!bookImage || !bookName || !price || !author){
            return res.status(400).json({ message: "Please provide all required fields" });
        }
        
        const newBook = new Book({
            bookImage,
            bookName,
            price,
            author,
            category,
            condition,
            quantity,
            seller: userId
        });
        
        await newBook.save();
        
        // Add book to user's bookforsale array
        await User.findByIdAndUpdate(userId, {
            $push: { bookforsale: newBook._id }
        });
        
        res.json({ 
            message: "Book added successfully",
            book: newBook
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
})
app.get('/books', async(req, res)=>{
  try {
    const { search, author, category } = req.query;
    let query = {};
    
    // Search by book name, author, or category
    if (search) {
      query.$or = [
        { bookName: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Filter by author
    if (author) {
      query.author = { $regex: author, $options: 'i' };
    }
    
    // Filter by category
    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }
    
    const books = await Book.find(query);
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
})
app.get("/books/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('seller', 'username email');
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get books uploaded by logged-in user
app.get("/mybooks", authoriseUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const books = await Book.find({ seller: userId }).sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Update book (only by seller)
app.put("/book/:id", authoriseUser, async (req, res) => {
  try {
    const bookId = req.params.id;
    const userId = req.user.id;
    
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    
    // Check if user is the seller
    if (book.seller.toString() !== userId) {
      return res.status(403).json({ message: "You are not authorized to update this book" });
    }
    
    const { bookImage, bookName, price, author, category, condition, quantity } = req.body;
    
    const updatedBook = await Book.findByIdAndUpdate(
      bookId,
      { bookImage, bookName, price, author, category, condition, quantity },
      { new: true, runValidators: true }
    );
    
    res.json({ 
      message: "Book updated successfully",
      book: updatedBook
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Delete book (only by seller)
app.delete("/book/:id", authoriseUser, async (req, res) => {
  try {
    const bookId = req.params.id;
    const userId = req.user.id;
    
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    
    // Check if user is the seller
    if (book.seller.toString() !== userId) {
      return res.status(403).json({ message: "You are not authorized to delete this book" });
    }
    
    await Book.findByIdAndDelete(bookId);
    
    // Remove book from user's bookforsale array
    await User.findByIdAndUpdate(userId, {
      $pull: { bookforsale: bookId }
    });
    
    res.json({ message: "Book deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// signup 
app.post("/signup",async(req,res)=>{
  let newUser = null;
  try {
    console.log('Signup request received:', { username: req.body?.username, email: req.body?.email });
    
    // Check if SECRET_KEY is configured
    if (!process.env.SECRET_KEY) {
      console.error('SECRET_KEY is not defined in environment variables');
      return res.status(500).json({ message: "Server configuration error. Please contact administrator." });
    }

    const {username , email , password} = req.body;
    
    // Validate input
    if(!username || !email || !password){
      return res.status(400).json({ message: "All fields are required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(400).json({ message: "User already exists with this email" });
    }

    // Hash password
    const hashPassword = await bcrypt.hash(password , 10);
    
    // Create new user
    newUser = new User({username , email, password:hashPassword});
    await newUser.save();
    console.log('✅ User created successfully:', newUser._id);
    
    // Create empty cart for new user (non-blocking - don't fail if this errors)
    try {
      const newCart = new Cart({ user: newUser._id, items: [] });
      await newCart.save();
      newUser.cartItems = newCart._id;
      await newUser.save();
      console.log('✅ Cart created successfully for user:', newUser._id);
    } catch (cartError) {
      console.error('⚠️ Error creating cart (non-critical):', cartError.message);
      // Continue - cart can be created later when user adds first item
    }
    
    // Generate token - this must succeed
    if (!process.env.SECRET_KEY) {
      throw new Error('SECRET_KEY is not configured');
    }
    
    const token = jwt.sign(
      {id:newUser._id.toString()},
      process.env.SECRET_KEY,
      {expiresIn:"1h"}
    );
    console.log('✅ Token generated successfully');
    
    // Prepare success response
    const responseData = {
      message:"Successfully Sign Up",
      token: token,
      user: {
        id: newUser._id.toString(),
        username: newUser.username,
        email: newUser.email
      }
    };
    
    console.log('✅ Sending success response for user:', newUser._id);
    
    // Send success response
    return res.status(200).json(responseData);
    
  } catch (error) {
    console.error('❌ Signup error:', error.message);
    console.error('Error stack:', error.stack);
    
    // If user was created but something else failed, try to clean up
    if (newUser && newUser._id) {
      try {
        await User.findByIdAndDelete(newUser._id);
        console.log('🧹 Cleaned up user due to error:', newUser._id);
      } catch (cleanupError) {
        console.error('❌ Error cleaning up user:', cleanupError.message);
      }
    }
    
    // Send error response only if headers haven't been sent
    if (!res.headersSent) {
      return res.status(500).json({
        message:"Server error during signup",
        error: error.message
      });
    } else {
      console.error('⚠️ Response already sent, cannot send error response');
    }
  }
})
app.post("/signin",async(req, res)=>{
  try {
    console.log('Signin request received:', { email: req.body?.email });
    
    // Check if SECRET_KEY is configured
    if (!process.env.SECRET_KEY) {
      console.error('SECRET_KEY is not defined in environment variables');
      return res.status(500).json({ message: "Server configuration error. Please contact administrator." });
    }

    const {email , password} = req.body;
    
    // Validate input
    if(!email || !password){
      return res.status(400).json({message:"Email and password are required"});
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({message:"Invalid email format"});
    }

    // Find user
    const searchUser = await User.findOne({email});
    if(!searchUser){
      return res.status(400).json({message:"User not found"});
    }

    // Compare password
    const isMatch = await bcrypt.compare(password , searchUser.password);
    if(!isMatch){
      return res.status(400).json({message:"Invalid Credentials"});
    }

    // Generate token
    const token = jwt.sign({id:searchUser._id},process.env.SECRET_KEY,{expiresIn:"1h"});
    
    res.json({
      message:"Login Successfully",
      token,
      user: {
        id: searchUser._id,
        username: searchUser.username,
        email: searchUser.email
      }
    });
  } catch (error) {
    console.error('Signin error details:', error);
    res.status(500).json({
      message:"Server error",
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
})

// Cart endpoints
// Add to cart
app.post("/cart/add", authoriseUser, async (req, res) => {
  try {
    const { bookId, quantity = 1 } = req.body;
    const userId = req.user.id;

    if (!bookId) {
      return res.status(400).json({ message: "Book ID is required" });
    }

    // Check if book exists
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    // Find or create cart
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = new Cart({ user: userId, items: [] });
      await cart.save();
    }

    // Check if book already in cart
    const existingItem = cart.items.find(item => item.book.toString() === bookId);
    if (existingItem) {
      existingItem.qty += quantity;
    } else {
      cart.items.push({ book: bookId, qty: quantity });
    }

    await cart.save();
    await cart.populate('items.book');
    res.json({ message: "Book added to cart", cart });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get cart
app.get("/cart", authoriseUser, async (req, res) => {
  try {
    const userId = req.user.id;
    let cart = await Cart.findOne({ user: userId }).populate('items.book');
    
    if (!cart) {
      cart = new Cart({ user: userId, items: [] });
      await cart.save();
    }

    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Update cart item quantity
app.put("/cart/update", authoriseUser, async (req, res) => {
  try {
    const { bookId, quantity } = req.body;
    const userId = req.user.id;

    if (!bookId || quantity === undefined) {
      return res.status(400).json({ message: "Book ID and quantity are required" });
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = cart.items.find(item => item.book.toString() === bookId);
    if (!item) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    if (quantity <= 0) {
      cart.items = cart.items.filter(item => item.book.toString() !== bookId);
    } else {
      item.qty = quantity;
    }

    await cart.save();
    await cart.populate('items.book');
    res.json({ message: "Cart updated", cart });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Remove from cart
app.delete("/cart/remove/:bookId", authoriseUser, async (req, res) => {
  try {
    const { bookId } = req.params;
    const userId = req.user.id;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = cart.items.filter(item => item.book.toString() !== bookId);
    await cart.save();
    await cart.populate('items.book');
    res.json({ message: "Item removed from cart", cart });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Clear cart
app.delete("/cart/clear", authoriseUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = [];
    await cart.save();
    res.json({ message: "Cart cleared", cart });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.listen(PORT , ()=>{
    console.log(`🚀 Server running on port ${PORT}`)
    console.log(`📚 BookStore API is ready!`)
})
