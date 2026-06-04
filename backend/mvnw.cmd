@echo off
set MAVEN_VERSION=3.9.5
set WRAPPER_DIR=%USERPROFILE%\.m2\wrapper
set MAVEN_HOME=%WRAPPER_DIR%\apache-maven-%MAVEN_VERSION%
set MAVEN_URL=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/%MAVEN_VERSION%/apache-maven-%MAVEN_VERSION%-bin.zip

if not exist "%MAVEN_HOME%\bin\mvn.cmd" (
    echo Downloading Maven %MAVEN_VERSION%...
    if not exist "%WRAPPER_DIR%" mkdir "%WRAPPER_DIR%"
    curl -o "%WRAPPER_DIR%\maven.zip" %MAVEN_URL%
    tar -xf "%WRAPPER_DIR%\maven.zip" -C "%WRAPPER_DIR%"
    del "%WRAPPER_DIR%\maven.zip"
)

"%MAVEN_HOME%\bin\mvn.cmd" %*
