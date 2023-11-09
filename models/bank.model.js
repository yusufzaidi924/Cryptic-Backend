import { format } from 'date-fns';
import { Database } from "../config/db.config.js";

export class BankModel {
  /**
   * @description
   * the following method fetches all blogs from the database
   * @returns the array of blogs fetched from the database
   */
  static async getBank(uid, count) {

    const query = `SELECT u.* FROM banks u JOIN( SELECT DISTINCT to_id, created_at, amount FROM transactions WHERE from_id = ${uid} ORDER BY created_at DESC LIMIT ${count} ) th ON u.id = th.to_id`;

    const users = await Database.executeQuery(query);

    return users;
  }

  /**
   * @Auth geniusdev0813@gmail.com
   * @Date 2023.11.1
   * @Desc Add New Bank
   */
  static async addNewBank(data) {
    const query = "INSERT INTO banks SET ?";


    // Get the current date
    const currentDate = new Date();

    // Format the date as "YYYY-MM-DD"
    const created_at = format(currentDate, 'yyyy-MM-dd HH:mm:ss');
    console.log(created_at);
    data.created_at = created_at;
    console.log(data);
    const result = await Database.executeQuery(query, data);

    return result;
  }

  /**
 * @Auth geniusdev0813@gmail.com
 * @Date 2023.11.1
 * @Desc Check if bank exists
 */
  static async checkBankExists(userId, accountNumber) {
    const query = `SELECT * FROM banks WHERE userId = ${userId} AND account_number = '${accountNumber}'`;
    const results = await Database.executeQuery(query);
    return results.length > 0;
  }


}
