<?php
session_start();
require "conect.php";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $login = trim($_POST["usuario"] ?? "");
    $password = $_POST["password"] ?? "";

    if ($login === "" || $password === "") {
        die("Llena todos los campos");
    }

    $sql = $conexion->prepare("SELECT id, nombre, password FROM usuario WHERE nombre = ? OR correo = ?");
    $sql->bind_param("ss", $login, $login);
    $sql->execute();
    $usuario = $sql->get_result()->fetch_assoc();

    if ($usuario && password_verify($password, $usuario["password"])) {
        session_regenerate_id(true);
        $_SESSION["id"] = $usuario["id"];
        $_SESSION["nombre"] = $usuario["nombre"];
        echo "Bienvenido " . htmlspecialchars($usuario["nombre"]);
    } else {
        echo "Usuario o contraseña incorrectos";
    }
}