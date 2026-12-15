variable "aws_region" {
  description = "AWS region (us-east-1 works on all accounts including AWS student/learner labs)"
  type        = string
  default     = "ap-southeast-2"
}

variable "instance_type" {
  description = "EC2 instance type (t3.small has 2GB RAM for MongoDB + Backend + Vite; t3.micro is 1GB)"
  type        = string
  default     = "t3.small"
}

variable "ssh_public_key_path" {
  description = "Path to your SSH public key"
  type        = string
  default     = "~/.ssh/id_rsa.pub"
}
