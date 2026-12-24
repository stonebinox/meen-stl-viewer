# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)

## Animated GLB models

If a GLB/GLTF contains animation clips, the viewer shows a "Close cap" button. The button, the Space key, or a click on the model plays the clip forward. Doing it again plays it in reverse. Doing it mid-playback flips direction from the current frame. Models without clips (STL, OBJ, FBX, PLY, STEP, GLBs with no clips) behave as before.

The primary clip is the one named `Close` (case-insensitive). If there is none, the first clip is used. Only one clip is played; there is no clip picker.

A sample is in `public/samples/animated-cap-sample.glb`. Regenerate it with:

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/make-animated-cap-sample.py
```

### Authoring checklist

- The cap is a separate node, with its pivot on the cap axis.
- Keyframe translation/rotation/scale only. No shape keys (or bake them).
- Bake constraints and drivers.
- One action, ideally named `Close`, going from open (first frame) to closed (last frame).
- Export glTF 2.0 `.glb` with animations enabled and Draco off.
- Unique node names. Model in metres.
- Check the file in a stock glTF viewer too.
- Use the real neck and cap dimensions from the CAD. Do not animate a fit that has not been modelled.

### Demo dry-run checklist

- Solid render mode (in wireframe modes the edge lines do not follow animated parts).
- Measure off, Section off.
- Press F (Fit to View) once the model is loaded.
- Use the HUD button or Space. Clicking the model also works but ignores drags.
- Do not load another file mid-demo.

### Known limitations

- Fit-to-view and clipping use the bounds from the load-time (open) pose.
- A file loaded while another is mid-load can be overwritten by the slower load (no load-race guard yet).
