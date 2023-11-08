import {
  STATUS_CODES,
  cookieAttributeForJwtToken,
  dbErrorCodes,
  userAuthRequiredFields,
  userLoginRequiredFields,
  resendCodeRequiredFields,
  verifyCodeRequiredFields,
  saveAuthDetailRequiredFields,
  restoreAccountRequiredFields,
  updateAuthRequiredFields,
  updatePassRequiredFields
} from "../helpers/constants.js";
import { AppError } from "../helpers/error.js";
import crypto from "crypto";

import {
  isAvailable,
  saveCookie,
  sendResponse,
  validate
} from "../helpers/utils.js";
import { AuthService } from "../services/auth.service.js";
import { sendOtpCode } from "../services/sms.service.js";

export class AuthController {
  /**
   * @description
   * the controller method to sign up a new user
   * @param {object} req the request object
   * @param {object} res the response object
   * @param {object} next the next middleware function in the application’s request-response cycle
   * @returns the newly created user
   */
  static async signUpUser(req, res, next) {
    const { body: requestBody } = req;

    console.log("------------- SIGN UP -------------");
    console.log(requestBody);
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(userAuthRequiredFields)
    );

    if (!allFieldsArePresent) {
      return next(
        new AppError("Some fields are missing", STATUS_CODES.BAD_REQUEST)
      );
    }

    const { username, password, phone } = requestBody;
    // if (!validate.password(password)) {
    //   return next(
    //     new AppError(
    //       'Please use a different password',
    //       STATUS_CODES.BAD_REQUEST
    //     )
    //   );
    // }

    try {
      const otpCode = crypto.randomInt(100000, 999999).toString();

      const exist = await AuthService.checkExistUser(phone);
      console.log(exist);
      if (exist) {
        return next(
          new AppError(
            "Phone number already exists",
            STATUS_CODES.INTERNAL_SERVER_ERROR,
            ""
          )
        );
      } else {
        const insertUserResult = await AuthService.signUpUser(
          username,
          password,
          phone,
          otpCode
        );

        // SEND SMS
        await sendOtpCode(phone, otpCode);

        return sendResponse(
          res,
          STATUS_CODES.SUCCESSFULLY_CREATED,
          "The user signed up successfully",
          {
            id: insertUserResult.insertId,
            username
          }
        );
      }
    } catch (error) {
      if (error.code === dbErrorCodes.ER_DUP_ENTRY) delete error.sql; // avoiding the sql query to prevent showcasing sensitive information in the response

      return next(
        new AppError(
          error.code === dbErrorCodes.ER_DUP_ENTRY
            ? "Username already exists"
            : error.message || "Internal Server Error",
          error.code === dbErrorCodes.ER_DUP_ENTRY
            ? STATUS_CODES.BAD_REQUEST
            : error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }

  /**
   * @description
   * the controller method to log in an existing user
   * @param {object} req the request object
   * @param {object} res the response object
   * @param {object} next the next middleware function in the application’s request-response cycle
   * @returns the information of the logged in user and the access token
   */
  static async logInUser(req, res, next) {
    const { body: requestBody } = req;

    console.log("-------------SING IN----------");
    console.log(requestBody);
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(userLoginRequiredFields)
    );

    if (!allFieldsArePresent)
      return next(
        new AppError("Some fields are missing", STATUS_CODES.BAD_REQUEST)
      );

    const { phone, password } = requestBody;

    try {
      const { user, token: access_token } = await AuthService.logInUser(
        phone,
        password
      );

      const updateResult = await new AuthController().updateOTPCode(phone);

      // saveCookie(res, cookieAttributeForJwtToken, access_token);

      return sendResponse(res, STATUS_CODES.OK, "User logged in successfully", {
        userId: user.id,
        username: user.username
      });
    } catch (error) {
      next(
        new AppError(
          error.message || "Internal Server Error",
          error.message === "Incorrect username" ||
            error.message === "Incorrect password"
            ? STATUS_CODES.BAD_REQUEST
            : error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }

  /**
   * @description
   * the controller method to resend code for OTP
   * @param {object} req the request object
   * @param {object} res the response object
   * @param {object} next the next middleware function in the application’s request-response cycle
   */
  static async resendCode(req, res, next) {
    const { body: requestBody } = req;
    console.log("----------- RESEND CODE -----------");
    console.log(requestBody);
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(resendCodeRequiredFields)
    );

    if (!allFieldsArePresent)
      return next(
        new AppError("phone number is missing", STATUS_CODES.BAD_REQUEST)
      );

    const { phone } = requestBody;

    try {
      const updateResult = await new AuthController().updateOTPCode(phone);

      return sendResponse(
        res,
        STATUS_CODES.SUCCESSFULLY_CREATED,
        "Sent code to your phone number successfully",
        {
          result: updateResult
        }
      );
    } catch (error) {
      next(
        new AppError(
          error.message || "Internal Server Error",
          error.message === "Incorrect username" ||
            error.message === "Incorrect password"
            ? STATUS_CODES.BAD_REQUEST
            : error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }

  /**
   * @description
   * the controller method to verify Code
   * @param {object} req the request object
   * @param {object} res the response object
   * @param {object} next the next middleware function in the application’s request-response cycle
   */
  static async verifyCode(req, res, next) {
    const { body: requestBody } = req;
    console.log("----------- VERIFY CODE -----------");
    console.log(requestBody);
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(verifyCodeRequiredFields)
    );

    if (!allFieldsArePresent)
      return next(
        new AppError("Some field is missing", STATUS_CODES.BAD_REQUEST)
      );

    const { phone, otp } = requestBody;

    try {
      const { user, token: token } = await AuthService.verifyCode(phone, otp);

      // saveCookie(res, cookieAttributeForJwtToken, access_token);

      return sendResponse(res, STATUS_CODES.OK, "User logged in successfully", {
        user: user,
        token
      });
    } catch (error) {
      next(
        new AppError(
          error.message || "Internal Server Error",
          error.message === "Incorrect username" ||
            error.message === "Incorrect password"
            ? STATUS_CODES.BAD_REQUEST
            : error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }

  async updateOTPCode(phone) {
    const otpCode = crypto.randomInt(100000, 999999).toString();

    // SEND SMS
    await sendOtpCode(phone, otpCode);

    const updateResult = await AuthService.updateOTP(phone, otpCode);
    return updateResult;
  }

  /**
   * @description
   * the controller method to log out a user
   * @param {object} req the request object
   * @param {object} res the response object
   * @param {object} next the next middleware function in the application’s request-response cycle
   */
  static logOutUser(req, res, next) {
    if (req.cookies[`${cookieAttributeForJwtToken}`]) {
      res.clearCookie(cookieAttributeForJwtToken);

      return sendResponse(res, STATUS_CODES.OK, "User logged out successfully");
    }

    return next(
      new AppError("You need to log in first", STATUS_CODES.BAD_REQUEST)
    );
  }

  /*********************************
   * SAVE USER DETAIL
   */
  static async saveUserDetail(req, res, next) {
    const { body: requestBody } = req;

    console.log("-------------- SAVE USER DETAIL -------------");
    console.log(requestBody);
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(saveAuthDetailRequiredFields)
    );

    if (!allFieldsArePresent) {
      return next(
        new AppError("Some fields are missing", STATUS_CODES.BAD_REQUEST)
      );
    }

    const {
      uid,
      first_name,
      last_name,
      street,
      city,
      state,
      zipcode,
      birthday,
      email,
      licenseState,
      licenseNumber,
      frontID,
      backID,
      selfie
    } = requestBody;

    const status = 1; // Submitted (pending)

    try {
      const updateResult = await AuthService.saveUserDetail(uid, {
        first_name,
        last_name,
        street,
        city,
        state,
        zipcode,
        birthday,
        email,
        licenseState,
        licenseNumber,
        frontID,
        backID,
        selfie,
        status
      });

      return sendResponse(
        res,
        STATUS_CODES.SUCCESSFULLY_CREATED,
        "Submit data successfully",
        {
          user: updateResult
        }
      );
    } catch (error) {
      if (error.code === dbErrorCodes.ER_DUP_ENTRY) delete error.sql; // avoiding the sql query to prevent showcasing sensitive information in the response

      return next(
        new AppError(
          error.code === dbErrorCodes.ER_DUP_ENTRY
            ? "Username already exists"
            : error.message || "Internal Server Error",
          error.code === dbErrorCodes.ER_DUP_ENTRY
            ? STATUS_CODES.BAD_REQUEST
            : error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }

  /********************************
   * UPDATE USER
   */
  static async updateUser(req, res, next) {
    const { body: requestBody } = req;

    console.log("-------------- SAVE USER DETAIL -------------");
    console.log(requestBody);
    // const allFieldsArePresent = isAvailable(
    //   requestBody,
    //   Object.values(updateAuthRequiredFields)
    // );

    // if (!allFieldsArePresent) {
    //   return next(
    //     new AppError("Some fields are missing", STATUS_CODES.BAD_REQUEST)
    //   );
    // }

    // const {
    //   uid,
    //   first_name,
    //   last_name,
    //   email,
    //   selfie
    // } = requestBody;

    // const status = 1; // Submitted (pending)
    const uid = req.params.id;
    const param = requestBody;
    try {
      const updateResult = await AuthService.saveUserDetail(uid, param);

      return sendResponse(
        res,
        STATUS_CODES.SUCCESSFULLY_CREATED,
        "Submit data successfully",
        {
          user: updateResult
        }
      );
    } catch (error) {
      if (error.code === dbErrorCodes.ER_DUP_ENTRY) delete error.sql; // avoiding the sql query to prevent showcasing sensitive information in the response

      return next(
        new AppError(
          error.code === dbErrorCodes.ER_DUP_ENTRY
            ? "Username already exists"
            : error.message || "Internal Server Error",
          error.code === dbErrorCodes.ER_DUP_ENTRY
            ? STATUS_CODES.BAD_REQUEST
            : error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }

  /**
   * @Auth geniusdev0813@gmail.com
   * @Date 2023.10.23
   * @Desc Update Password
   */
  static async updatePassword(req, res, next) {
    const { body: requestBody } = req;

    console.log("-------------- SAVE USER DETAIL -------------");
    console.log(requestBody);
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(updatePassRequiredFields)
    );

    if (!allFieldsArePresent) {
      return next(
        new AppError("Some fields are missing", STATUS_CODES.BAD_REQUEST)
      );
    }

    const {
      uid,
      oldPass,
      newPass,

    } = requestBody;


    try {
      const updateResult = await AuthService.changePassword(uid,
        oldPass,
        newPass
      );

      return sendResponse(
        res,
        STATUS_CODES.SUCCESSFULLY_CREATED,
        "Password is updated successfully!",
        {
          user: updateResult
        }
      );
    } catch (error) {
      if (error.code === dbErrorCodes.ER_DUP_ENTRY) delete error.sql; // avoiding the sql query to prevent showcasing sensitive information in the response

      return next(
        new AppError(
          error.code === dbErrorCodes.ER_DUP_ENTRY
            ? "Username already exists"
            : error.message || "Internal Server Error",
          error.code === dbErrorCodes.ER_DUP_ENTRY
            ? STATUS_CODES.BAD_REQUEST
            : error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }



  /**
  * @Auth geniusdev0813@gmail.com
  * @Date 2023.10.23
  * @Desc restoreAccount
  */
  static async restoreAccount(req, res, next) {
    const { body: requestBody } = req;
    console.log("----------- RESTORE ACCOUNT CODE -----------");
    console.log(requestBody);
    const allFieldsArePresent = isAvailable(
      requestBody,
      Object.values(restoreAccountRequiredFields)
    );

    if (!allFieldsArePresent)
      return next(
        new AppError("Some field is missing", STATUS_CODES.BAD_REQUEST)
      );
    const { uid } = requestBody;

    try {
      const { user, token: token } = await AuthService.restoreAccount(uid);

      // saveCookie(res, cookieAttributeForJwtToken, access_token);

      return sendResponse(res, STATUS_CODES.OK, "User logged in successfully", {
        user: user,
        token
      });
    } catch (error) {
      next(
        new AppError(
          error.message || "Internal Server Error",
          error.message === "Incorrect username" ||
            error.message === "Incorrect password"
            ? STATUS_CODES.BAD_REQUEST
            : error.status || STATUS_CODES.INTERNAL_SERVER_ERROR,
          error.response || error
        )
      );
    }
  }
}
