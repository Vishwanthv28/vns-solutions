# Restore the project

1. Clone the repository:

   ```sh
   git clone https://github.com/Vishwanthv28/vns-solutions.git
   cd vns-solutions
   ```

2. Create `.env.local` privately from `.env.example`:

   ```sh
   copy .env.example .env.local
   ```

   Edit `.env.local` locally and replace every placeholder with the real
   backend configuration. Never commit `.env.local`, paste its contents into
   chat, or upload it.

3. Install the exact npm dependencies:

   ```sh
   npm ci
   ```

4. Start the project:

   ```sh
   npm run dev -- --port 5178
   ```

   Open `http://127.0.0.1:5178/`.
