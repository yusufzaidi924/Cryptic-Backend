import { Database } from "../config/db.config.js";
import { format } from 'date-fns';
import { generateReferralCode } from "../helpers/utils.js";
export class AuthModel {
  /**
   * @description
   * the following method creates and saves a new user into the database
   * @param {string} username the username of the user to be created
   * @param {string} password the hash password of the user to be created
   * @returns the newly created user, if all ok
   */
  static async createUser(username, password, phone, otp) {
    const query = "INSERT INTO users SET ?";
    // Get the current date
    const currentDate = new Date();

    // Format the date as "YYYY-MM-DD"
    const created_at = format(currentDate, 'yyyy-MM-dd');
    console.log(created_at);
    const referral_code = generateReferralCode();
    const params = { username, password, phone, otp, referral_code, created_at };

    const result = await Database.executeQuery(query, params);

    return result;
  }

  /**
   * @description
   * the following method creates and saves a new user into the database
   * @param {string} username the username of the user to be created
   * @param {string} password the hash password of the user to be created
   * @returns the newly created user, if all ok
   */
  static async updateOTP(phone, otp) {
    const query = `UPDATE users SET otp = '${otp}' WHERE ?`;
    const params = { phone };

    const result = await Database.executeQuery(query, params);

    return result;
  }

  /**
   * @description
   * the following method fetches a user corresponding to a particular user attribute
   * @param {string} attribute the attribute for which the user is to be fetched
   * @param {any} value the value of the attribute
   * @returns the user, if exists
   */
  static async findUserByAttribute(attribute, value) {
    const query = `SELECT * FROM users WHERE ${attribute} = ?`;
    const params = [value];

    const result = await Database.executeQuery(query, params);

    return result[0];
  }

  /**
   * @description
   * the following method fetches a user corresponding to a particular user attribute
   * @param {string} attribute the attribute for which the user is to be fetched
   * @param {any} value the value of the attribute
   * @returns the user, if exists
   */
  static async verifyCode(phone, otp) {
    const query = `SELECT * FROM users WHERE phone = ${phone} AND ?`;
    const params = [otp];

    const result = await Database.executeQuery(query, params);

    return result[0];
  }


  /**
   * @description
   * the following method fetches a user corresponding to a particular user attribute
   * @param {string} attribute the attribute for which the user is to be fetched
   * @param {any} value the value of the attribute
   * @returns the user, if exists
   */
  static async restoreAccount(uid) {
    const query = `SELECT * FROM users WHERE id = ${uid}`;
    const params = [];

    const result = await Database.executeQuery(query, params);

    return result[0];
  }

  /**
   * @description
   * the following method fetches a user corresponding to a particular user attribute
   * @param {string} attribute the attribute for which the user is to be fetched
   * @param {any} value the value of the attribute
   * @returns the user, if exists
   */
  static async updateUserDetail(uid, params) {
    const query = `UPDATE users SET ? WHERE id=${uid}`;

    const result = await Database.executeQuery(query, params);

    return result;
  }
}
