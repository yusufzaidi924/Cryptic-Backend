import { Database } from "../config/db.config.js";

export class TransactionModel {
  /**
   * @description
   * the following method fetches all blogs from the database
   * @returns the array of blogs fetched from the database
   */
  static async getRecentSentUsers(uid, count) {

    const query = `SELECT u.* FROM users u JOIN( SELECT DISTINCT to_id, created_at, amount FROM transactions WHERE from_id = ${uid} ORDER BY created_at DESC LIMIT ${count} ) th ON u.id = th.to_id`;

    const users = await Database.executeQuery(query);

    return users;
  }

  /**
   * @Auth geniusdev0813@gmail.com
   * @Date 2023.10.24
   * @Desc Save Transaction
   */
  static async saveTransaction(data) {
    const query = "INSERT INTO transactions SET ?";
    // Get the current date
    // const currentDate = new Date();

    // Format the date as "YYYY-MM-DD"
    // const created_at = format(currentDate, 'yyyy-MM-dd');
    // console.log(created_at);
    // const params = { username, password, phone, otp,  };

    const result = await Database.executeQuery(query, data);

    return result;
  }


}
