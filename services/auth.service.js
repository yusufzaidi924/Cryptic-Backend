import { USER_STATUS } from "../helpers/constants.js";
import {
  getJwtToken,
  getHashPassword,
  verifyUserPassword
} from "../helpers/utils.js";
import { AuthModel } from "../models/auth.model.js";

export const AuthService = {};

/**
 * @description
 * the service method to check if user exist
 * @param {string} phone the phone of the user
 * @returns the logged in user along with the access token
 */
AuthService.checkExistUser = async phone => {
  const user = await AuthModel.findUserByAttribute("phone", phone);

  if (user) {
    return true;
  } else {
    return false;
  }
  throw Error("Incorrect phone number");
};

/**
 * @description
 * the service method to sign up a new user
 * @param {string} username the username of the user to be created
 * @param {string} password the plaintext password of the user to be created
 * @returns the newly created user
 */
AuthService.signUpUser = async (username, password, phone, otpCode) => {
  const hashPassword = await getHashPassword(password);

  const user = await AuthModel.createUser(
    username,
    hashPassword,
    phone,
    otpCode
  );

  return user;
};

/**
 * @description
 * the service method to resend code
 * @param {string} phone number
 */
AuthService.updateOTP = async (phone, otpCode) => {
  const user = await AuthModel.updateOTP(phone, otpCode);

  return user;
};

/**
 * @description
 * the service method to log in an existing user
 * @param {string} username the username of the user
 * @param {string} password the plaintext password of the user
 * @returns the logged in user along with the access token
 */
AuthService.logInUser = async (phone, password) => {
  const user = await AuthModel.findUserByAttribute("phone", phone);

  if (user) {
    const authCheck = await verifyUserPassword(password, user.password);

    if (authCheck) {

      if (user.status == USER_STATUS.DELETED) {
        throw Error("This account was deleted");
      } else if (user.status == USER_STATUS.SUSPENDED) {
        throw Error("This account was suspended. Please contact administrator!");
      }
      //   const jwtPayload = {
      //     userId: user.id,
      //     username: user.username
      //   };

      //   const token = getJwtToken(jwtPayload);

      return { user };
    }
    throw Error("Incorrect password");
  }
  throw Error("Incorrect username");
};

/**
 * @description
 * the service method to verify Code & log in an existing user
 * @param {string} username the username of the user
 * @param {string} otp the plaintext otp of the user
 * @returns the logged in user along with the access token
 */
AuthService.verifyCode = async (phone, otp) => {
  const user = await AuthModel.verifyCode(phone, otp);

  if (user) {
    const jwtPayload = {
      userId: user.id,
      username: user.username
    };

    const token = getJwtToken(jwtPayload);

    return { user, token };
  }
  throw Error("Incorrect username");
};

/**
 * @description
 * the service method to verify Code & log in an existing user
 * @param {string} uid the uid of the user
 * @returns the logged in user along with the access token
 */
AuthService.restoreAccount = async (uid) => {
  const user = await AuthModel.restoreAccount(uid);

  if (user) {
    const jwtPayload = {
      userId: user.id,
      username: user.username
    };

    const token = getJwtToken(jwtPayload);

    return { user, token };
  }
  throw Error("Incorrect username");
};

/******************************
 * Update User Detail
 */
AuthService.saveUserDetail = async (uid, param) => {
  const user = await AuthModel.updateUserDetail(uid, param);

  return user;
};

/*****************************
 * Change Password
 */
AuthService.changePassword = async (uid, oldPass, newPass) => {
  const user = await AuthModel.findUserByAttribute("id", uid);

  if (user) {
    const authCheck = await verifyUserPassword(oldPass, user.password);

    if (authCheck) {

      const hashPassword = await getHashPassword(newPass);

      const param = {
        password: hashPassword
      }
      const newUser = await AuthModel.updateUserDetail(uid, param);


      //   const jwtPayload = {
      //     userId: user.id,
      //     username: user.username
      //   };

      //   const token = getJwtToken(jwtPayload);

      return { newUser };
    }
    throw Error("Incorrect password");
  }
  throw Error("Incorrect Data. Please re-login!");
}
