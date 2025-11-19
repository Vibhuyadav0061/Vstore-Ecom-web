import { useState } from 'react'
import Navbar from './Components/Navbar.jsx'
import BookShow from './Components/BookShow.jsx'
import Cart from './Components/Cart.jsx'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import './App.css'
import NewBook from './Components/NewBook.jsx'
import BookView from './Components/BookView.jsx'
import SignUp from './Components/SignUp.jsx';
import SignIn from './Components/SignIn.jsx';
import User from './Components/User.jsx';
import { ApiProvider } from './context/ApiContext.jsx';

function App() {
  const [showCart , setShowCart] = useState(false)

  return (
    <ApiProvider>
      <Navbar setShowCart = {setShowCart} showCart = {showCart}/>
      {showCart && <Cart cartClose = {()=> setShowCart(false)}/>}
      <Routes>
        <Route path='/' element={<BookShow/>}/>
        <Route path='/newbook' element={ <NewBook/>}/>
        <Route path='/book/:id' element={ <BookView/>}/>
        <Route path='/signup' element={<SignUp/>} />
        <Route path='/signin' element={<SignIn/>} />
        <Route path='/dashboard' element={<User/>} />
      </Routes>
    </ApiProvider>
  )
}

export default App
