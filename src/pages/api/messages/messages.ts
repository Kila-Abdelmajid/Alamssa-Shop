import { query } from "@/lib/db";
import { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if(req.method==='GET'){
        try{
            const result = await query('SELECT * FROM messages ORDER BY sended_at DESC');   
        res.status(200).json(result);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }
    else if(req.method === 'POST'){
        const {name,Email,Sujet,Message} = req.body;
        try{
            const result = await query('INSERT INTO messages (name,Email,Sujet,Message,user_id) VALUES (?,?,?,?,?)',[name,Email,Sujet,Message,2]) as { insertId: number };
            res.status(201).json({ id: result.insertId, name, Email, Sujet, Message });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Internal Server Error l3adab' });
            
        }

    }
    else if(req.method === 'DELETE'){
        const {message_id} = req.body;
         if (!message_id) {
        return res.status(400).json({ error: 'ID message requis' });
      }
        await query('DELETE FROM messages where message_id =?',[message_id]);
        
        return res.status(200).json({ message: 'message supprimé' });

    }



     
    

}