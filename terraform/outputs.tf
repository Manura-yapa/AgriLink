output "public_ip_address" {
  value = aws_instance.agrilink_vm.public_ip
}

output "ssh_command" {
  value = "ssh ubuntu@${aws_instance.agrilink_vm.public_ip}"
}