/* eslint-disable import/no-extraneous-dependencies */
import { STATUS_CODES, cookieAttributeForJwtToken } from '../helpers/constants.js';
import { AppError } from '../helpers/error.js';
import { verifyJwtToken } from '../helpers/utils.js';

export const AuthMiddlewares = {};

/**
 * @description
 * the following middleware checks whether a user is currently logged in
 * and it is to be used in all private routes
 * @param {object} req the request object
 * @param {object} res the response object
 * @param {object} next the next middleware function in the application’s request-response cycle
 */
AuthMiddlewares.checkAuth = async (req, res, next) => {
  // const token = req.cookies[`${cookieAttributeForJwtToken}`];
  const authHeader = req.headers['authorization'];
  console.log(authHeader);
  if (authHeader) {
    const tokenArr = authHeader.split(' '); // Assuming the token is in the format "Bearer <token>"
    if (tokenArr.length > 1) {
      const token = tokenArr[1];
      if (token) {
        try {
          const decodedToken = verifyJwtToken(token);

          // res.locals.user = {
          //   id: decodedToken.userId,
          //   username: decodedToken.username,
          // };
          next();
        } catch (error) {
          return next(new AppError('You are not authorized', STATUS_CODES.UNAUTHORIZED));
        }
      } else return next(new AppError('You are not authorized', STATUS_CODES.UNAUTHORIZED));
    }
    // Perform further operations with the token
  } else {
    // No Authorization header present
    // Handle accordingly
    return next(new AppError('You are not authorized', STATUS_CODES.UNAUTHORIZED));
  }


};

/**
 * @description
 * the following middleware checks if a user is already logged in
 * @param {object} req the request object
 * @param {object} res the response object
 * @param {object} next the next middleware function in the application’s request-response cycle
 */
AuthMiddlewares.isAuthenticated = async (req, res, next) => {
  const token = req.cookies[`${cookieAttributeForJwtToken}`];

  if (!token) return next();
  return next(new AppError('You are already logged in', STATUS_CODES.BAD_REQUEST));
};
