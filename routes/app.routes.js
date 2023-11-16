// import { UserController } from '../controllers/user.controller.js'
import { AppController } from '../controllers/app.controller.js'
import { AuthMiddlewares } from '../middlewares/auth.middleware.js'

// routes responsible for user and blog management
export const appRoutes = app => {
  app
    .route('/app/getCallToken')
    // .post(AuthMiddlewares.checkAuth, AppController.generateCallToken)
    .post(AppController.generateCallToken);

  app
    .route('/app/getRecentSentUsers')
    // .post(AuthMiddlewares.checkAuth, AppController.generateCallToken)
    .post(AppController.getRecentSentUsers);

  app
    .route('/app/saveTransaction')
    // .post(AuthMiddlewares.checkAuth, AppController.generateCallToken)
    .post(AppController.saveTransaction);

  app
    .route('/app/sendReferralCode')
    // .post(AuthMiddlewares.checkAuth, AppController.generateCallToken)
    .post(AppController.sendReferralCode);

  app
    .route('/app/addNewCard')
    // .post(AuthMiddlewares.checkAuth, AppController.generateCallToken)
    .post(AppController.addNewCard);

  app
    .route('/app/addNewBank')
    // .post(AuthMiddlewares.checkAuth, AppController.generateCallToken)
    .post(AppController.addNewBank);

  app
    .route('/app/SendiOSCallRequest')
    // .post(AuthMiddlewares.checkAuth, AppController.generateCallToken)
    .post(AppController.sendiOSCallRequest);



  // app
  //   .route('/updateUserStatus/:id')
  //   // .put(AuthMiddlewares.checkAuth, UserController.updateUserStatus);
  //   .put(UserController.updateUserStatus)

  // app
  //   .route('/blogs')
  //   .get(UserController.getAllBlogs)
  //   .post(AuthMiddlewares.checkAuth, UserController.createBlog)

  // app
  //   .route('/blogs/:id')
  //   .get(UserController.getBlogById)
  //   .patch(AuthMiddlewares.checkAuth, UserController.updateBlog)
  //   .delete(AuthMiddlewares.checkAuth, UserController.deleteBlog)

  // app
  //   .route('/users/:id')
  //   // .get(AuthMiddlewares.checkAuth, UserController.getUserById)
  //   .get(UserController.getUserById)
  //   .patch(AuthMiddlewares.checkAuth, UserController.updateUser)
  //   .delete(AuthMiddlewares.checkAuth, UserController.deleteUser)
}
