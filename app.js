import express from 'express'
import multer from 'multer'
import path from 'path'
import cors from 'cors'
import { fileURLToPath } from 'url'
import cookieParser from 'cookie-parser'
import {} from 'dotenv/config.js'
import { userRoutes } from './routes/user.routes.js'
// import { webRoutes } from "./routes/web.routes.js";

import { STATUS_CODES } from './helpers/constants.js'
import { authRoutes } from './routes/auth.routes.js'
import { AppError, handleError } from './helpers/error.js'

import {
  isAvailable,
  saveCookie,
  sendResponse,
  validate
} from './helpers/utils.js'
import { appRoutes } from './routes/app.routes.js'

const app = express()
app.use(
  cors({
    origin: 'http://localhost:3000' // Replace with the actual URL of your React application
  })
)

// Set the static path for the uploads directory
const __filename = fileURLToPath(import.meta.url)

const __dirname = path.dirname(__filename)

app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Have Node serve the files for our built React app
app.use(express.static(path.resolve(__dirname, './client/build')))

// configure multer storage
// const storage = multer.diskStorage({
//   destination: function(req, file, cb) {
//     cb(null, "uploads/");
//   },
//   filename: function(req, file, cb) {
//     cb(null, file.originalname);
//   }
// });

// // create multer instance
// const upload = multer({ storage: storage });

var storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Uploads is the Upload_folder_name
    cb(null, 'uploads')
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now() + '.jpg')
  }
})

// Define the maximum size for uploading
// picture i.e. 1 MB. it is optional
const maxSize = 100 * 1000 * 1000

var upload = multer({
  storage: storage,
  limits: { fileSize: maxSize }
  // fileFilter: function(req, file, cb) {
  //   // Set the filetypes, it is optional
  // var filetypes = /jpeg|jpg|png/;
  //   // var mimetype = filetypes.test(file.mimetype);

  //   var extname = filetypes.test(path.extname(file.originalname).toLowerCase());

  //   // if (mimetype && extname) {
  //   //   return cb(null, true);
  //   // }

  //   // cb(
  //   //   "Error: File upload only supports the " +
  //   //     "following filetypes - " +
  //   //     filetypes
  //   // );
  // }

  // mypic is the name of file attribute
}).single('file')

app.route('/uploadFile').post(function (req, res, next) {
  console.log('-------------- UPLOAD FILE -------------')
  upload(req, res, function (err) {
    console.log('---------- Upload Result ------------')
    console.log(err)
    if (err) {
      // ERROR occurred (here it can be occurred due
      // to uploading image of size greater than
      // 1MB or uploading different file type)
      console.error(err)
      res.send(err)
    } else {
      console.log('------- SUCCESS UPLOAD FILE --------')
      // SUCCESS, image successfully uploaded
      const filePath = req.file.path // Retrieve the file path
      console.log(filePath)
      return sendResponse(res, STATUS_CODES.OK, 'Upload successfully', {
        filePath: filePath
      })
    }
  })
})

// middlewares
app.use(express.json())
app.use(cookieParser())

// routes
authRoutes(app)
userRoutes(app)
appRoutes(app)

// define upload route

// app.all("*", (req, _, next) => {
//   next(
//     new AppError(
//       `Can't find ${req.method} ${req.originalUrl} on this server!`,
//       STATUS_CODES.NOT_FOUND
//     )
//   );
// });

// All other GET requests not handled before will return our React app
app.get('*', (req, res) => {
  res.sendFile(path.resolve(__dirname, './client/build', 'index.html'))
})

// centralized error handling
app.use((err, req, res, _) => {
  handleError(err, req, res, _)
})

// running the server
const PORT = process.env.PORT || 3300
app.listen(PORT, () => console.log(`Server running at ${PORT}`))
