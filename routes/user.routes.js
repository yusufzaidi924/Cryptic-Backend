import { UserController } from "../controllers/user.controller.js";
import { AuthMiddlewares } from "../middlewares/auth.middleware.js";

// routes responsible for user and blog management
export const userRoutes = app => {
  app
    .route("/getUsers")
    .get(UserController.getAllUsers)
    .post(AuthMiddlewares.checkAuth, UserController.getAllUsers);

  app
    .route("/updateBtcAddress/:id")
    // .post(AuthMiddlewares.checkAuth, UserController.updateWalletAddress);
    // .post(AuthMiddlewares.checkAuth, UserController.updateBtcAddress);
    .post(UserController.updateBtcAddress);


  app
    .route("/updateUserStatus/:id")
    // .put(AuthMiddlewares.checkAuth, UserController.updateUserStatus);
    .put(UserController.updateUserStatus);


  app
    .route("/sendInviteSMS")
    // .put(AuthMiddlewares.checkAuth, UserController.updateUserStatus);
    .post(UserController.sendInviteSMS);


  app
    .route("/blogs")
    .get(UserController.getAllBlogs)
    .post(AuthMiddlewares.checkAuth, UserController.createBlog);

  app
    .route("/blogs/:id")
    .get(UserController.getBlogById)
    .patch(AuthMiddlewares.checkAuth, UserController.updateBlog)
    .delete(AuthMiddlewares.checkAuth, UserController.deleteBlog);

  app
    .route("/users/:id")
    // .get(AuthMiddlewares.checkAuth, UserController.getUserById)
    .get(UserController.getUserById)
    .patch(AuthMiddlewares.checkAuth, UserController.updateUser)
    .delete(AuthMiddlewares.checkAuth, UserController.deleteUser);

    app
    .route("/sendVoip")
    .post(AuthMiddlewares.isAuthenticated, UserController.sendVoip);
};
