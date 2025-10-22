const path = require('path');
const express = require('express');
const multer = require('multer');
const file_utils = require('./utils/file_utils');
const mongoose = require('mongoose');
const session = require("express-session");
const cookieParser = require("cookie-parser");
const csrf = require("tiny-csrf");
const mongoDBStore = require("connect-mongodb-session")(session);


const adminRoutes = require('./routes/admin');
const shopRoutes = require('./routes/shop');
const errorController = require('./controllers/error');
const MONGODB_URI = "mongodb://127.0.0.1:27017/pb_2025_14K2_musial";

mongoose.set("strictQuery", false);
const store = new mongoDBStore({
    uri: MONGODB_URI,
    collection: "sessions",
});

const app = express();

app.set('view engine', 'ejs');
app.set('views', 'views');

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use("/images", express.static(path.join(__dirname, "images")));

app.use(
    multer({ storage: file_utils.fileStorage, fileFilter: file_utils.fileFilter })
        .single("image")
);

// 🔹 najpierw cookie, session, csrf:
app.use(cookieParser("our very-unique-cookie-parser-secret"));
app.use(
    session({
        secret: "our-session-secret-backend-programming",
        resave: false,
        saveUninitialized: false,
        store: store
    })
);

app.use(csrf("1234567ThisIsSecret9876543210PAI",
    ["POST", "DELETE", "PUT", "PATCH"], ["/logout", /\/product(\/.*)?/i])
);

app.use((req, res, next) => {
    res.locals.myToken = req.csrfToken();
    next();
});

// 🔹 dopiero teraz routing:
app.use('/admin', adminRoutes);
app.use(shopRoutes);

// 🔹 i dopiero na końcu obsługa błędów:
app.use(errorController.get404);
app.use(errorController.get500);

(async () => {
    try {
        await mongoose.connect(MONGODB_URI, {});
        app.listen(33333, () => {
            console.log('Server is running on port 33333');
        });
    } catch (err) {
        console.log(err);
    }
})();
