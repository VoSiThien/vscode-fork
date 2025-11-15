# Fork Visual Studio Code -  Modify its core UI and write a simple AI app

## Clone Code
Git clone https://github.com/VoSiThien/vscode-embedded.git
## Setup Environment
Download
* [Node.JS](https://nodejs.org/en/download), x64 or ARM64, version >=22.20.x
  * If using nvm, consider updating your default node installation with:
    ``` bash
    nvm alias default <VERSION>
    ```
* [Python](https://www.python.org/downloads/), version >=3.6.x (required for node-gyp; check the [node-gyp readme](https://github.com/nodejs/node-gyp#installation) for the currently supported Python versions)
  * Run command to check if python is working
    ``` bash
    python --version
    ```
    * If there is no result returned you need to add PATH for it to the environment variable
      * Add two PATH to environment variable -> System variables -> Path:
      ``` bash
      C:\Users\<USER>\AppData\Local\Programs\Python
      C:\Users\<USER>\AppData\Local\Programs\Python\Scripts
      ```
  * It is recommended to install the setuptools package otherwise you may get difficult to debug errors.
    ``` bash
    pip install setuptools
    ```
  * VSCode cần node-gyp để build dependency.
    * You can install node-gyp using npm:
      ``` bash
      npm install -g node-gyp
      node-gyp --version
      ```
* VSCode needs the C/C++ compiler toolchain for your platform:
  * Windows 10/11 (x64 or ARM64)
    * Install the Visual C++ Build Environment by either installing the [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/). The minimum workload to install is Desktop Development with C++. But there are additional components from "Individual components":
      * MSVC v143 - VS 2022 C++ x64/x86 Spectre-mitigated libs (Latest) (use ARM64, not ARM for Windows on ARM, but the x64/x86 may still be needed)
      * C++ ATL for latest build tools with Spectre Mitigations
      * C++ MFC for latest build tools with Spectre Mitigations
      * Windows on ARM only: Windows 10 SDK (10.0.20348.0)
  > [!Important]
  > You need to restart your device so that it can receive the settings.

* VScode needs npm-run-all to install:
  ``` bash
  npm install -g npm-run-all
  ```
## Build and Run
### Install and build all of the dependencies using npm:
* Open source with vscode then run install command on terminal:
  ``` bash
  npm install
  ```
  If you encounter error C1083: Cannot open include file: 'node_object_wrap.h': No such file or directory
  * Cause is node-gyp Caching error: The node-gyp cache directory may be corrupted or the header files are not placed properly.
  * How to fix:
  ``` bash
  npm cache clean --force
  ```
  (This command clears the npm cache, including part of the node-gyp cache.)

  Delete node_modules and package-lock.json and run npm install again
### Run
* Compile TypeScript: VSCode is written in TypeScript. You need to compile your TypeScript (.ts) code to JavaScript (.js) before running it.

  In the root directory of the repository, run the following command:
  ``` bash
  npm run compile
  ```
  This command will run the TypeScript compiler once, generate all the necessary JavaScript files, and put them in the output directory (usually out).
  * Compile automatically (for dev):
    ``` bash
    npm run watch
    ```
    This command is usually run with tsc with the --watch (or -w) option. It performs the following steps:
    1. **First compile:** Like `compile`, it compiles the entire source code and creates/updates the output directory (`out`).
    2. **Watches:** It then keeps the process running and **watches** for any changes in the source files (`.ts`).
    3. **Incremental compile:** When you save a file, it only recompiles the affected files (incremental compile), making updates very fast.
* Run VSCode:

  Desktop
    * Windows:
      ``` bash
      .\scripts\code.bat
      ```
    * Linux/MacOS:
      ``` bash
      ./scripts/code.sh
      ```

  VS Code for the Web
    * Windows:
      ``` bash
      .\scripts\code-web.bat
      ```
    * Linux/MacOS:
      ``` bash
      ./scripts/code-web.sh
      ```
## UI
* When the application is launched, press Ctrl + Shift + P and enter:
  ``` bash
  Open Ai Assistant
  ```
<p align="center">
  <img alt="VS Code in action" src="image-readme/image.png">
</p>

<p align="center">
  <img alt="VS Code in action" src="image-readme/image-1.png">
</p>

<p align="center">
  <img alt="VS Code in action" src="image-readme/image-2.png">
</p>

<p align="center">
  <img alt="VS Code in action" src="image-readme/image-4.png">
</p>

