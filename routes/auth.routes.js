import { AuthController } from "../controllers/auth.controller.js";
import { AuthMiddlewares } from "../middlewares/auth.middleware.js";

// routes responsible for auth management
export const authRoutes = app => {
  app
    .route("/signup")
    .post(AuthMiddlewares.isAuthenticated, AuthController.signUpUser);

  app
    .route("/login")
    .post(AuthMiddlewares.isAuthenticated, AuthController.logInUser);

  app
    .route("/resendCode")
    .post(AuthMiddlewares.isAuthenticated, AuthController.resendCode);

  app
    .route("/verifyCode")
    .post(AuthMiddlewares.isAuthenticated, AuthController.verifyCode);

  app
    .route("/saveUserDetail")
    .post(AuthMiddlewares.isAuthenticated, AuthController.saveUserDetail);

  app
    .route("/restoreAccount")
    .post(AuthMiddlewares.isAuthenticated, AuthController.restoreAccount);

  app.route("/logout").post(AuthController.logOutUser);
};
