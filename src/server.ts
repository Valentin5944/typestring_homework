import { createApp } from "./app.js";
import { config } from "./config.js";
import { createContainer } from "./container.js";

const app = createApp(createContainer(config), config);

app.listen(config.port, () => {
	console.log(`Server is running on http://localhost:${config.port}`);
});
